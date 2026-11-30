import { unavailableReason } from '../courses/availability'
import type { Exercise } from '../courses/schema'

export function metrics(exercises: Exercise[], completed: Record<string, string>) {
  const eligible = exercises.filter((item) => !unavailableReason(item))
  const done = eligible.filter((item) => Boolean(completed[item.key])).length
  const total = eligible.length
  return { done, total, percent: total ? Math.round(done * 100 / total) : 0 }
}

export function duration(exercises: Exercise[]) {
  return exercises.reduce((sum, item) => sum + item.estimatedMinutes, 0)
}
