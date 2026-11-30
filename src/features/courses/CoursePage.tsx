import { Check, ChevronDown } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ProgressBar } from '../../components/ProgressBar'
import { usePersistence } from '../progress/context'
import { duration, metrics } from '../progress/metrics'
import { difficultyLabels, exercisePath, findCourse, listExercises, nextExercise, typeLabels } from './catalog'
import { unavailableReason } from './availability'

export function CoursePage() {
  const { courseId } = useParams()
  const course = findCourse(courseId)
  const { hash } = useLocation()
  const { progress, updateProgress } = usePersistence()
  useEffect(() => {
    if (courseId && course) updateProgress((current) => ({ ...current, lastCourse: courseId }))
  }, [course, courseId, updateProgress])
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash])
  if (!course) return <div className="page"><h1 className="page-title">Cursus niet gevonden</h1><Link to="/cursussen" className="text-link">Naar cursussen</Link></div>
  const all = listExercises(course)
  const next = nextExercise(course, progress.completed, progress.lastExercise)
  const stats = metrics(all, progress.completed)
  const started = Boolean(stats.done || progress.lastExercise?.startsWith(course.id + '/'))
  return <div className="page course-page">
    <header className="course-heading">
      <div>
        <h1 className="page-title">{course.title}</h1>
        <p className="course-description">{course.description}</p>
        <p className="course-meta">{difficultyLabels[course.difficulty]} <span>·</span> {duration(all)} min</p>
      </div>
      <div className="course-continue">
        <div className="progress-label"><span>{stats.done} van {stats.total} afgerond</span><strong>{stats.percent}%</strong></div>
        <ProgressBar value={stats.percent} label="Cursusvoortgang" />
        {next && <Link className="button primary" to={exercisePath(next)}>{stats.done === stats.total ? 'Opdrachten bekijken' : started ? 'Verdergaan' : 'Starten'}</Link>}
      </div>
    </header>
    <details className="course-objectives disclosure">
      <summary>Leerdoelen <ChevronDown size={16} aria-hidden="true" /></summary>
      <ul>{course.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul>
    </details>
    <div className="course-modules">{course.modules.map((module) => {
      const moduleStats = metrics(module.exercises, progress.completed)
      return <section id={module.id} className="module-section" key={module.id} aria-labelledby={`heading-${module.id}`}>
        <div className="module-heading">
          <div><h2 id={`heading-${module.id}`}>{module.title}</h2><p>{module.description}</p></div>
          <span>{moduleStats.done}/{moduleStats.total} afgerond</span>
        </div>
        <ul className="module-list">{module.exercises.map((exercise) => {
          const unavailable = unavailableReason(exercise)
          const completed = Boolean(progress.completed[exercise.key])
          return <li className="exercise-row" key={exercise.key}>
            <span className="exercise-row-title">{exercise.title}</span>
            <span className="exercise-row-type">{typeLabels[exercise.type]}</span>
            <span className={`exercise-row-status ${completed && !unavailable ? 'is-completed' : ''}`}>
              {unavailable ? 'Niet beschikbaar' : completed ? <><Check size={15} aria-hidden="true" /> Afgerond</> : 'Openstaand'}
            </span>
            <Link to={exercisePath(exercise)} className="button secondary" aria-label={`Openen: ${exercise.title}`}>Openen</Link>
          </li>
        })}</ul>
      </section>
    })}</div>
  </div>
}
