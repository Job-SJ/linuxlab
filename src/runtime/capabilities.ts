import { config } from '../config/app'
import type { Capability } from './types'

const capabilities: Capability[] = ['terminal', 'programmatic', 'persistence']
if (config.runtime.distro === 'debian') capabilities.push('bash', 'debian')
if (config.runtime.wisp) capabilities.push('network')

export const runtimeCapabilities: ReadonlySet<Capability> = new Set(capabilities)
