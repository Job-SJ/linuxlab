import { useSyncExternalStore } from 'react'
import { UnkernelRuntime } from './unkernel/runtime'
import type { Environment, LinuxRuntime } from './types'

export const environments: Record<Environment, LinuxRuntime> = {
  course: new UnkernelRuntime('course'),
  playground: new UnkernelRuntime('playground'),
}

export function useRuntime(environment: Environment) {
  const runtime = environments[environment]
  const state = useSyncExternalStore(runtime.subscribe, runtime.getState)
  return { runtime, state }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    for (const runtime of Object.values(environments)) void runtime.sync().catch(() => undefined)
  }
})
