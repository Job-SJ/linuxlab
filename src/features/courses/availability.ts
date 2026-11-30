import { runtimeCapabilities } from '../../runtime/capabilities'
import type { Capability } from '../../runtime/types'
import type { Exercise } from './schema'

export function unavailableReason(exercise: Exercise, capabilities: ReadonlySet<Capability> = runtimeCapabilities) {
  if (exercise.type !== 'practical') return undefined
  if (exercise.unavailableReason) return exercise.unavailableReason
  const required = new Set<Capability>(['bash', ...exercise.capabilities])
  const missing = [...required].filter((item) => !capabilities.has(item))
  return missing.length ? `Deze oefening vereist ${missing.join(', ')}.` : undefined
}
