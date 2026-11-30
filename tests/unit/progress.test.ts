import { describe, expect, it } from 'vitest'
import { courses, listExercises } from '../../src/features/courses/catalog'
import { metrics } from '../../src/features/progress/metrics'
import { captureEvidence, exportProgress, freshProgress, importProgress, loadStored, progressSchema } from '../../src/features/progress/storage'
import { markdownReport } from '../../src/services/export'

const course = courses[0]!
const items = listExercises(course)
const key = items[0]!.key
const now = '2026-11-30T12:00:00.000Z'

describe('versioned local progress', () => {
  it('reads persisted progress and computes course and module completion', () => {
    const progress = { ...freshProgress(), completed: { [key]: now }, lastCourse: course.id, lastExercise: key }
    const storage = { getItem: () => JSON.stringify(progress) }
    expect(loadStored(storage, 'progress', progressSchema, freshProgress())).toEqual(progress)
    expect(metrics(items, progress.completed)).toEqual({ done: 1, total: 18, percent: 6 })
    expect(metrics(course.modules[0]!.exercises, progress.completed).percent).toBe(20)
  })

  it('rejects corrupted storage, invalid records, and unknown versions', () => {
    expect(loadStored({ getItem: () => '{' }, 'progress', progressSchema, freshProgress())).toEqual(freshProgress())
    expect(() => importProgress('{"version":2}')).toThrow(/versie 1/)
    expect(() => importProgress(JSON.stringify({ ...freshProgress(), completed: { [key]: 'yesterday' } }))).toThrow(/versie 1/)
  })

  it('round-trips answers and explicitly captured evidence in JSON and Markdown', () => {
    const progress = captureEvidence({
      ...freshProgress(), completed: { [key]: now }, answers: { [key]: 'Mijn antwoord' },
    }, key, 'first line\n```\nlast line')
    const filename = exportProgress(progress)
    expect(importProgress(filename)).toEqual(progress)
    const markdown = markdownReport([course], progress)
    expect(markdown).toContain(course.title)
    expect(markdown).toContain('Status: voltooid')
    expect(markdown).toContain('Mijn antwoord')
    expect(markdown).toContain('````text\nfirst line\n```\nlast line\n````')
  })
})
