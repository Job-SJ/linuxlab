export type Environment = 'course' | 'playground'
export type Capability = 'bash' | 'debian' | 'network' | 'persistence' | 'programmatic' | 'terminal'
export type RuntimeState =
  | { status: 'idle' | 'downloading' | 'booting' | 'ready' | 'resetting' }
  | { status: 'error'; message: string }

export interface CommandResult {
  stdout: string
  stderr: string
  exitCode: number | null
  signal: number | null
}

export interface TerminalSession {
  output: ReadableStream<Uint8Array>
  ended: Promise<unknown>
  write(input: string): Promise<void>
  resize(cols: number, rows: number): void
  close(): void
}

export interface LinuxRuntime {
  getState(): RuntimeState
  subscribe(listener: () => void): () => void
  capabilities: ReadonlySet<Capability>
  initialize(): Promise<void>
  exec(script: string): Promise<CommandResult>
  terminal(cols: number, rows: number, cwd?: string): Promise<TerminalSession>
  sync(): Promise<void>
  restart(): Promise<void>
  reset(): Promise<void>
}
