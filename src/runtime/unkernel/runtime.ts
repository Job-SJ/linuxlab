import { config, runtimeAsset } from '../../config/app'
import { runtimeCapabilities } from '../capabilities'
import type { Environment, LinuxRuntime, RuntimeState } from '../types'
import type { WorkerKernel } from 'unkernel/web'

type SDK = typeof import('unkernel/web')
type Operation = 'initialize' | 'restart' | 'reset'

function message(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

export class UnkernelRuntime implements LinuxRuntime {
  private state: RuntimeState = { status: 'idle' }
  private readonly listeners = new Set<() => void>()
  private pending?: { kind: Operation; promise: Promise<void> }
  private vm?: WorkerKernel
  private syncInterval?: number
  private releaseDisk?: () => void
  private readonly disk: { kind: 'data'; template: 'bundled'; backend: 'idb'; name: string }
  readonly capabilities = runtimeCapabilities

  constructor(environment: Environment) {
    const scope = encodeURIComponent(config.base)
    this.disk = { kind: 'data', template: 'bundled', backend: 'idb', name: `linuxlab-${scope}-${config.runtime.distro}-${environment}` }
  }

  getState = () => this.state
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  private set(state: RuntimeState) {
    this.state = state
    this.listeners.forEach((listener) => listener())
  }

  private operation(kind: Operation, task: () => Promise<void>): Promise<void> {
    if (this.pending) {
      if (this.pending.kind === kind) return this.pending.promise
      return this.pending.promise.catch(() => undefined).then(() => this.operation(kind, task))
    }
    const promise = task().catch((error: unknown) => {
      this.set({ status: 'error', message: message(error) })
      throw error
    }).finally(() => { this.pending = undefined })
    this.pending = { kind, promise }
    return promise
  }

  private async lockDisk() {
    if (this.releaseDisk) return
    if (!navigator.locks) throw new Error('Web Locks vereisen HTTPS of localhost.')
    await new Promise<void>((resolve, reject) => {
      void navigator.locks.request(this.disk.name, { ifAvailable: true }, async (lock) => {
        if (!lock) {
          reject(new Error('Deze Linux-omgeving is al geopend in een ander tabblad. Sluit dat tabblad en probeer opnieuw.'))
          return
        }
        await new Promise<void>((unlock) => {
          this.releaseDisk = unlock
          resolve()
        })
      }).catch(reject)
    })
  }

  private unlockDisk() {
    this.releaseDisk?.()
    this.releaseDisk = undefined
  }

  private async boot(sdk: SDK) {
    this.set({ status: 'downloading' })
    await this.lockDisk()
    try {
      const support = await sdk.checkSupport()
      if (!support.ok) throw new Error(support.problems.join(' '))
      const vm = await sdk.createKernel({
        worker: true,
        cpus: 1,
        memoryMiB: config.runtime.memoryMiB,
        distro: runtimeAsset(`${config.runtime.distro}.erofs`),
        kernel: config.runtime.externalAssets ? runtimeAsset('unkernel.wasm') : undefined,
        disks: [this.disk],
        net: config.runtime.wisp ? { kind: 'net', backend: { kind: 'wisp', servers: config.runtime.wisp } } : undefined,
        onProgress: ({ stage }) => {
          if (stage === 'instantiate' || stage === 'start') this.set({ status: 'booting' })
        },
      })
      this.vm = vm
      void vm.exited.then(({ kind, reason }) => {
        if (this.vm !== vm) return
        this.vm = undefined
        window.clearInterval(this.syncInterval)
        this.unlockDisk()
        this.set({ status: 'error', message: `Linux is gestopt (${reason || kind}). Start de omgeving opnieuw.` })
      })
      const probe = await vm.exec('/bin/sh', ['-c', 'true'], { signal: AbortSignal.timeout(35_000) })
      if (probe.exitCode !== 0 || this.vm !== vm) throw new Error('De Linux-shell reageert niet.')
      this.set({ status: 'ready' })
      this.syncInterval = window.setInterval(() => { void this.sync().catch(() => undefined) }, 4_000)
    } catch (error) {
      await this.stop()
      this.unlockDisk()
      throw error
    }
  }

  initialize() {
    if (this.state.status === 'ready') return Promise.resolve()
    return this.operation('initialize', async () => {
      this.set({ status: 'downloading' })
      await this.boot(await import('unkernel/web'))
    })
  }

  private readyVm() {
    if (!this.vm || this.state.status !== 'ready') throw new Error('Start eerst de Linux-omgeving.')
    return this.vm
  }

  exec(script: string) {
    return this.readyVm().exec(this.capabilities.has('bash') ? '/bin/bash' : '/bin/sh', ['-c', script], {
      maxBuffer: 64 * 1024,
      signal: AbortSignal.timeout(25_000),
    })
  }

  terminal(cols: number, rows: number, cwd?: string) {
    const bash = this.capabilities.has('bash')
    return this.readyVm().spawn(bash ? '/bin/bash' : '/bin/sh', ['-i'], {
      cols, rows, cwd,
      env: {
        // Flush guest writes before Bash displays the next prompt, even on a quick reload.
        ...(bash && { PROMPT_COMMAND: '/bin/sync' }),
        ...(cwd && { PROMPT_DIRTRIM: '1' }),
      },
    })
  }

  async sync() {
    if (this.state.status === 'ready') await this.vm?.sync()
  }

  private async stop() {
    const vm = this.vm
    this.vm = undefined
    window.clearInterval(this.syncInterval)
    if (!vm) return
    try {
      vm.write('poweroff\n')
      await Promise.race([vm.exited, timeout(5_000)])
    } finally {
      vm.stop()
      await vm.exited
    }
  }

  restart() {
    return this.operation('restart', async () => {
      this.set({ status: 'resetting' })
      await this.stop()
      await this.boot(await import('unkernel/web'))
    })
  }

  reset() {
    return this.operation('reset', async () => {
      this.set({ status: 'resetting' })
      await this.lockDisk()
      try {
        await this.stop()
        const sdk = await import('unkernel/web')
        await sdk.resetDataDisk(this.disk)
        this.set({ status: 'idle' })
      } finally {
        this.unlockDisk()
      }
    })
  }
}

function timeout(ms: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, ms))
}
