import { unavailableReason } from '../courses/availability'
import type { Exercise } from '../courses/schema'
import type { CommandResult, LinuxRuntime } from '../../runtime/types'

export type ExerciseState = 'waiting' | 'preparing' | 'ready' | 'checking' | 'resetting' | 'error'

export function exerciseDirectory(exercise: Exercise) {
  return `/home/user/linuxlab/${exercise.key}`
}

function quote(value: string) {
  return "'" + value.replaceAll("'", "'\\''") + "'"
}

export function feedback(result: CommandResult, passed: string, failed: string) {
  const success = result.exitCode === 0
  return {
    success,
    message: [result.stdout.trim(), result.stderr.trim()].filter(Boolean).join('\n')
      || (success ? passed : result.signal ? `De controle is gestopt door signaal ${result.signal}.` : failed),
  }
}

const runInDirectory = (directory: string, script: string) =>
  `cd -- ${quote(directory)} && /bin/bash -c ${quote(script)}`

function safeDirectory(directory: string, reset = false) {
  return `target=${quote(directory)}
parent=$(dirname -- "$target")
# Reset can unlink a symlink at the exercise path without traversing it.
checked="${reset ? '$parent' : '$target'}"
if [[ $(realpath -m -- "$checked") != "$checked" ]]; then
  echo 'Een onderdeel van het oefenpad is een symbolische link.' >&2
  exit 1
fi
mkdir -p -- "$parent"`
}

export class ExerciseEngine {
  private readonly queue = new Map<string, Promise<unknown>>()

  constructor(private readonly runtime: LinuxRuntime) {}

  private run<T>(exercise: Exercise, task: () => Promise<T>) {
    const previous = this.queue.get(exercise.key)
    const next = (previous ?? Promise.resolve()).catch(() => undefined).then(task)
    this.queue.set(exercise.key, next)
    const clear = () => { if (this.queue.get(exercise.key) === next) this.queue.delete(exercise.key) }
    void next.then(clear, clear)
    return next
  }

  unavailable(exercise: Exercise) {
    return unavailableReason(exercise, this.runtime.capabilities)
  }

  private check(exercise: Exercise) {
    if (this.runtime.getState().status !== 'ready') throw new Error('Start eerst de Linux-omgeving.')
    const reason = this.unavailable(exercise)
    if (reason) throw new Error(reason)
  }

  prepare(exercise: Exercise, reset = false) {
    return this.run(exercise, async () => {
      this.check(exercise)
      const directory = exerciseDirectory(exercise)
      const result = await this.runtime.exec(`set -euo pipefail
${safeDirectory(directory, reset)}
${reset ? 'rm -rf -- "$target"' : ''}
mkdir -p -- "$target"
if [[ ! -f "$target/.linuxlab-prepared-v1" ]]; then
  ${runInDirectory(directory, exercise.setupScript ?? ':')}
  touch -- "$target/.linuxlab-prepared-v1"
fi`)
      const report = feedback(result, 'De oefenomgeving is klaar.', 'Voorbereiden is mislukt.')
      if (!report.success) throw new Error(report.message)
      await this.runtime.sync()
      return directory
    })
  }

  validate(exercise: Exercise) {
    return this.run(exercise, async () => {
      this.check(exercise)
      if (!exercise.validationScript) throw new Error('Er is geen controlescript voor deze oefening.')
      const directory = exerciseDirectory(exercise)
      const result = await this.runtime.exec(`set -euo pipefail
${safeDirectory(directory)}
${runInDirectory(directory, exercise.validationScript)}`)
      await this.runtime.sync()
      return feedback(result, 'De oefening is voltooid.', 'De uitkomst voldoet nog niet aan de opdracht.')
    })
  }
}
