import { BookOpen, Terminal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePersistence } from '../progress/context'
import { unavailableReason } from './availability'
import { exercisePath, findCourse, findExercise } from './catalog'
import { CourseList } from './CourseList'

export function Home() {
  const { progress } = usePersistence()
  const exercise = findExercise(progress.lastExercise)
  const course = findCourse(exercise?.key.split('/')[0])
  const resume = exercise && course && !unavailableReason(exercise) ? { exercise, course } : undefined
  const ResumeIcon = resume?.exercise.type === 'practical' ? Terminal : BookOpen

  return <div className="page overview-page">
    <h1 className="page-title">Overzicht</h1>
    {resume && <section className="overview-resume" aria-labelledby="resume-heading">
      <h2 id="resume-heading">Laatst geopend</h2>
      <div className="resume-row">
        <span className="resume-icon"><ResumeIcon size={20} aria-hidden="true" /></span>
        <div><Link to={exercisePath(resume.exercise)}>{resume.exercise.title}</Link><p>{resume.course.title}</p></div>
        <Link className="button secondary" to={exercisePath(resume.exercise)}>Verdergaan</Link>
      </div>
    </section>}
    <section aria-labelledby="overview-courses">
      <h2 id="overview-courses" className="section-title">Beschikbare cursussen</h2>
      <CourseList />
    </section>
  </div>
}
