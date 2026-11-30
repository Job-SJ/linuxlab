import { BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ProgressBar } from '../../components/ProgressBar'
import { usePersistence } from '../progress/context'
import { metrics } from '../progress/metrics'
import { coursePath, courses, difficultyLabels, exercisePath, listExercises, nextExercise } from './catalog'

export function CourseList() {
  const { progress } = usePersistence()
  if (!courses.length) return <p className="empty-state">Er zijn geen cursussen beschikbaar.</p>

  return <table className="course-table">
    <thead>
      <tr><th scope="col">Cursus</th><th scope="col">Inhoud</th><th scope="col">Voortgang</th><th scope="col">Actie</th></tr>
    </thead>
    <tbody>{courses.map((course) => {
      const exercises = listExercises(course)
      const stats = metrics(exercises, progress.completed)
      const opened = progress.lastExercise?.startsWith(course.id + '/')
      const next = nextExercise(course, progress.completed, progress.lastExercise)
      const action = stats.done > 0 && stats.done === stats.total ? 'Bekijken' : opened || stats.done ? 'Verdergaan' : 'Starten'
      const destination = next && action !== 'Bekijken' ? exercisePath(next) : coursePath(course)

      return <tr key={course.id}>
        <th scope="row">
          <div className="course-identity">
            <span className="course-icon"><BookOpen size={23} strokeWidth={1.7} aria-hidden="true" /></span>
            <div className="course-name"><Link to={coursePath(course)}>{course.title}</Link><span>{difficultyLabels[course.difficulty]}</span></div>
          </div>
        </th>
        <td className="course-contents">{course.modules.length} {course.modules.length === 1 ? 'module' : 'modules'}<span>{exercises.length} {exercises.length === 1 ? 'opdracht' : 'opdrachten'}</span></td>
        <td className="course-progress">
          <div className="progress-label"><span>{stats.done} van {stats.total} afgerond</span><strong>{stats.percent}%</strong></div>
          <ProgressBar value={stats.percent} label={`Voortgang ${course.title}`} />
        </td>
        <td className="course-action"><Link to={destination} className="button primary">{next ? action : 'Bekijken'}</Link></td>
      </tr>
    })}</tbody>
  </table>
}
