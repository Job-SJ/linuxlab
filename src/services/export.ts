import type { Course } from '../features/courses/schema'
import type { Progress } from '../features/progress/storage'
import { listExercises } from '../features/courses/catalog'

function fenced(text: string) {
  const longest = Math.max(2, ...Array.from(text.matchAll(/`+/g), (match) => match[0].length))
  const delimiter = '`'.repeat(longest + 1)
  return `${delimiter}text\n${text}\n${delimiter}`
}

export function markdownReport(courses: Course[], progress: Progress) {
  return courses.map((course) => [
    `# ${course.title}`,
    ...listExercises(course).map((exercise) => {
      const answer = progress.answers[exercise.key]
      const evidence = progress.evidence[exercise.key]
      const option = exercise.type === 'choice' ? exercise.options.find((item) => item.id === answer) : undefined
      return [
        `## ${exercise.title}`,
        progress.completed[exercise.key] ? 'Status: voltooid' : 'Status: open',
        answer ? `### Antwoord\n\n${fenced(option?.label ?? answer)}` : undefined,
        evidence ? `### Vastgelegde terminaluitvoer\n\n${fenced(evidence.text)}` : undefined,
      ].filter(Boolean).join('\n\n')
    }),
  ].join('\n\n')).join('\n\n') + '\n'
}

export function downloadFile(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
}
