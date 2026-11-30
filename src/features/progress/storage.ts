import { z } from 'zod'

export const exerciseKey = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*){2}$/)
export const recordKey = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
const limits = { answer: 12_000, output: 24_000 }

export const progressSchema = z.object({
  version: z.literal(1),
  completed: z.record(exerciseKey, z.iso.datetime()),
  answers: z.record(exerciseKey, z.string().max(limits.answer)),
  evidence: z.record(exerciseKey, z.object({
    type: z.literal('terminal-output'), text: z.string().max(limits.output), capturedAt: z.iso.datetime(),
  })),
  lastCourse: recordKey.optional(),
  lastExercise: exerciseKey.optional(),
})
export type Progress = z.infer<typeof progressSchema>
export const freshProgress = (): Progress => ({ version: 1, completed: {}, answers: {}, evidence: {} })
export const preferenceSchema = z.object({
  version: z.literal(1),
  theme: z.enum(['light', 'dark', 'system']),
  fontSize: z.number().int().min(12).max(24),
  terminal: z.enum(['graphite', 'midnight', 'light']),
})
export type Preferences = z.infer<typeof preferenceSchema>
export const defaultPreferences: Preferences = { version: 1, theme: 'light', fontSize: 14, terminal: 'graphite' }

export function loadStored<T>(storage: Pick<Storage, 'getItem'>, key: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    const raw = storage.getItem(key)
    if (!raw) return fallback
    const value = schema.safeParse(JSON.parse(raw))
    return value.success ? value.data : fallback
  } catch {
    return fallback
  }
}

export function importProgress(source: string): Progress {
  if (source.length > 2_000_000) throw new Error('Het voortgangsbestand is te groot.')
  const result = progressSchema.safeParse(JSON.parse(source))
  if (!result.success) throw new Error('Dit bestand heeft geen geldig LinuxLab-voortgangsformaat (versie 1).')
  return result.data
}

export function exportProgress(progress: Progress) {
  return JSON.stringify(progress, null, 2) + '\n'
}

export function captureEvidence(progress: Progress, key: string, text: string): Progress {
  return {
    ...progress,
    evidence: { ...progress.evidence, [key]: { type: 'terminal-output', text: text.slice(-limits.output), capturedAt: new Date().toISOString() } },
  }
}
