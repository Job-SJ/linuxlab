import { describe, expect, it, vi } from 'vitest'
import { ExerciseEngine, exerciseDirectory, feedback } from '../../src/features/exercises/engine'
import { courses, listExercises } from '../../src/features/courses/catalog'
import type { Capability, CommandResult, LinuxRuntime } from '../../src/runtime/types'

const example = listExercises(courses[0]!)[1]!
const ok: CommandResult = { stdout: '', stderr: '', exitCode: 0, signal: null }

function mockRuntime() {
  return {
    capabilities: new Set<Capability>(['terminal', 'bash', 'debian']),
    getState: vi.fn<LinuxRuntime['getState']>(() => ({ status: 'ready' })),
    subscribe: vi.fn(),
    initialize: vi.fn(),
    exec: vi.fn<LinuxRuntime['exec']>().mockResolvedValue(ok),
    terminal: vi.fn(),
    sync: vi.fn(),
    restart: vi.fn(),
    reset: vi.fn(),
  } satisfies LinuxRuntime
}

describe('exercise engine with a mocked LinuxRuntime', () => {
  it('rejects unavailable capabilities and runtime errors before setup', async () => {
    const runtime = mockRuntime()
    const engine = new ExerciseEngine(runtime)
    runtime.getState.mockReturnValueOnce({ status: 'error', message: 'offline' })
    await expect(engine.prepare(example)).rejects.toThrow(/Start eerst/)
    runtime.capabilities.delete('bash')
    await expect(engine.prepare(example)).rejects.toThrow(/vereist bash/)
    expect(runtime.exec).not.toHaveBeenCalled()
  })

  it('queues setup and validation and returns feedback based on the exit code', async () => {
    const runtime = mockRuntime()
    runtime.exec.mockResolvedValueOnce(ok).mockResolvedValueOnce({ ...ok, exitCode: 1, stdout: 'Ontbreekt' })
    const engine = new ExerciseEngine(runtime)
    const [root, result] = await Promise.all([engine.prepare(example), engine.validate(example)])
    expect(root).toBe(exerciseDirectory(example))
    expect(runtime.exec.mock.calls[0]?.[0]).toContain('if [[ ! -f "$target/.linuxlab-prepared-v1" ]]')
    expect(runtime.exec.mock.calls[1]?.[0]).not.toContain('touch --')
    expect(result).toEqual({ success: false, message: 'Ontbreekt' })
    expect(runtime.sync).toHaveBeenCalledTimes(2)
  })

  it('returns a setup failure and can reset within the exact exercise directory', async () => {
    const runtime = mockRuntime()
    const engine = new ExerciseEngine(runtime)
    runtime.exec.mockResolvedValueOnce({ ...ok, exitCode: 9, stderr: 'setup error' })
    await expect(engine.prepare(example)).rejects.toThrow('setup error')
    await expect(engine.prepare(example, true)).resolves.toBe(exerciseDirectory(example))
    const script = runtime.exec.mock.calls[1]?.[0]
    expect(script).toContain(exerciseDirectory(example))
    expect(script).toContain('rm -rf -- "$target"')
  })

  it('uses stderr and signal information when appropriate', () => {
    expect(feedback({ ...ok, stdout: 'a', stderr: 'b' }, 'ok', 'fail')).toEqual({ success: true, message: 'a\nb' })
    expect(feedback({ ...ok, exitCode: null, signal: 9 }, 'ok', 'fail').message).toMatch(/signaal 9/)
  })
})
