import { ArrowRight, BookOpen, Check, ChevronRight, Clock3, Layers3, Terminal } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ProgressBar } from '../../components/ProgressBar'
import { usePersistence } from '../progress/context'
import { duration, metrics } from '../progress/metrics'
import { difficultyLabels, exercisePath, findCourse, listExercises, nextExercise, typeLabels } from './catalog'
import { unavailableReason } from './availability'
import { moduleIcon } from './icons'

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
  if (!course) return <div className="page"><h1>Cursus niet gevonden</h1><Link to="/" className="text-link">Naar overzicht</Link></div>
  const all = listExercises(course)
  const next = nextExercise(course, progress.completed, progress.lastExercise)
  const stats = metrics(all, progress.completed)
  return <div className="page course-page">
    <section className="course-banner card">
      <div>
        <span className="tile-icon"><BookOpen size={25} /></span>
        <h1>{course.title}</h1>
        <p>{course.description}</p>
        <div className="course-meta"><span className="level">{difficultyLabels[course.difficulty]}</span><span><Layers3 size={16} />{course.modules.length} modules</span><span><Terminal size={16} />{all.length} oefeningen</span><span><Clock3 size={16} />{duration(all)} min</span></div>
      </div>
      <div className="course-continue">
        <div className="progress-label"><span>{stats.done} van {stats.total} afgerond</span><strong>{stats.percent}%</strong></div>
        <ProgressBar value={stats.percent} label="Cursusvoortgang" />
        {next && <Link className="button primary" to={exercisePath(next)}>{stats.done ? 'Verder met de cursus' : 'Start cursus'}<ArrowRight size={16} /></Link>}
      </div>
    </section>
    <section className="objectives card"><h2>Wat je leert</h2><ul>{course.objectives.map((objective) => <li key={objective}><Check size={16} />{objective}</li>)}</ul></section>
    <div className="section-heading"><div><h2>Modules</h2><p>Elke module bouwt voort op de vorige.</p></div></div>
    <div className="course-stack">{course.modules.map((module, index) => {
      const Icon = moduleIcon(index)
      const moduleStats = metrics(module.exercises, progress.completed)
      return <section id={module.id} className="card module-card" key={module.id}>
        <div className="module-card-head"><span className="tile-icon"><Icon size={21} /></span><div><h3>{module.title}</h3><p>{module.description}</p></div><span className="module-score">{moduleStats.done}/{moduleStats.total} · {moduleStats.percent}%</span></div>
        <ul className="module-list">{module.exercises.map((exercise) => <li key={exercise.key}>
          <Link className="module-summary" to={exercisePath(exercise)}>
            <span className={progress.completed[exercise.key] ? 'completed-mini' : 'empty-mini'} />
            <span className="module-name">{exercise.title}</span>
            <span className="module-count">{unavailableReason(exercise) ? 'Niet beschikbaar' : typeLabels[exercise.type]} · {exercise.estimatedMinutes} min</span><ChevronRight size={15} className="muted" />
          </Link>
        </li>)}</ul>
      </section>
    })}</div>
  </div>
}
