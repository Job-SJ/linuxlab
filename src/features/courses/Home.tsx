import { ArrowDownToLine, ArrowRight, BookOpen, ChevronRight, CircleCheck, Clock3, FlaskConical, Layers3, LockKeyhole, Terminal, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { config } from '../../config/app'
import { ProgressBar } from '../../components/ProgressBar'
import { usePersistence } from '../progress/context'
import { duration, metrics } from '../progress/metrics'
import { coursePath, courses, difficultyLabels, exercisePath, findCourse, listExercises, nextExercise } from './catalog'
import { moduleIcon } from './icons'

function TerminalPreview() {
  return <div className="hero-terminal" aria-label="Voorbeeld van een Linux-terminal">
    <div className="terminal-preview-head">
      <span className="window-dots" aria-hidden="true"><i /><i /><i /></span>
      <span><Terminal size={13} /> user@linuxlab — bash</span>
    </div>
    <div className="preview-code">
      <p><b>user@linuxlab</b><span className="preview-path">:~</span>$ uname -s</p>
      <p className="preview-output">Linux</p>
      <p className="preview-spaced"><b>user@linuxlab</b><span className="preview-path">:~</span>$ cat /etc/os-release</p>
      <p className="preview-output">PRETTY_NAME="{config.runtime.distroLabel}"</p>
      <p className="preview-spaced"><b>user@linuxlab</b><span className="preview-path">:~</span>$ <span className="block-cursor" /></p>
    </div>
    <div className="preview-footer"><span className="status-dot" /> TERMINALVOORBEELD</div>
  </div>
}

export function Home() {
  const { progress } = usePersistence()
  const featured = findCourse(progress.lastCourse) ?? courses[0]
  const current = featured ? nextExercise(featured, progress.completed, progress.lastExercise) : undefined
  const featuredStats = featured ? metrics(listExercises(featured), progress.completed) : { done: 0, total: 0, percent: 0 }

  return <div className="page dashboard">
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <div className="hero-label"><Terminal size={15} /> HET INTERACTIEVE LINUX LAB</div>
        <h1 id="hero-title">Learn Linux<br />by using <em>Linux.</em></h1>
        <p>Oefen met een echt Linux-systeem in je browser. Van je eerste terminalcommando tot zelfstandig systeembeheer.</p>
        <div className="hero-actions">
          {current && <Link className="button primary" to={exercisePath(current)}>{featuredStats.done || progress.lastExercise ? 'Ga verder met leren' : 'Start met leren'}<ArrowRight size={17} /></Link>}
          {config.features.playground && <Link className="button secondary" to="/speeltuin"><FlaskConical size={17} />Open speeltuin</Link>}
        </div>
      </div>
      <TerminalPreview />
    </section>
    <div className="benefits" aria-label="Over de leeromgeving">
      <span><Terminal size={16} />Echte {config.runtime.distroLabel}-omgeving</span>
      <span><Zap size={16} />Direct in je browser</span>
      <span><LockKeyhole size={16} />Geen account nodig</span>
    </div>

    <div className="dashboard-grid">
      <section aria-labelledby="course-heading">
        <div className="section-heading"><div><h2 id="course-heading">Jouw leerpad</h2><p>Werk stap voor stap door de Linux-basis.</p></div>
          {featured && <Link to={coursePath(featured)} className="text-link">Cursusoverzicht <ArrowRight size={15} /></Link>}
        </div>
        <div className="course-stack">
          {courses.map((course) => {
            const exercises = listExercises(course)
            return <article className="course-card" key={course.id}>
              <div className="course-card-head">
                <div className="tile-icon"><BookOpen size={23} strokeWidth={1.7} /></div>
                <div><h3><Link to={coursePath(course)}>{course.title}</Link></h3><p>{course.description}</p></div>
                <span className="level">{difficultyLabels[course.difficulty]}</span>
              </div>
              <div className="course-meta"><span><Layers3 size={15} />{course.modules.length} modules</span><span><Terminal size={15} />{exercises.length} oefeningen</span><span><Clock3 size={15} />{duration(exercises)} min</span></div>
              <ul className="module-list">
                {course.modules.map((module, index) => {
                  const Icon = moduleIcon(index)
                  const stats = metrics(module.exercises, progress.completed)
                  return <li key={module.id}><Link to={`${coursePath(course)}#${module.id}`} className="module-summary">
                    <span className="module-icon"><Icon size={17} /></span>
                    <span className="module-name">{module.title}</span>
                    <span className="module-count">{stats.done > 0 ? `${stats.done}/${stats.total} voltooid` : `${module.exercises.length} oefeningen`}</span>
                    <ChevronRight size={15} className="muted" />
                  </Link></li>
                })}
              </ul>
            </article>
          })}
          {!courses.length && <p className="card empty-card">Er zijn nog geen cursussen beschikbaar.</p>}
        </div>
      </section>
      <section aria-labelledby="progress-heading">
        <div className="section-heading"><div><h2 id="progress-heading">Jouw voortgang</h2><p>Je werk blijft in deze browser.</p></div></div>
        <div className="card progress-card">
          <div className="progress-card-title"><span className="tile-icon"><CircleCheck size={20} /></span><div><h3>{featured?.title ?? 'Cursusvoortgang'}</h3><p>{featuredStats.done} van {featuredStats.total} afgerond</p></div></div>
          <div className="progress-label"><span>Cursusvoortgang</span><strong>{featuredStats.percent}%</strong></div>
          <ProgressBar value={featuredStats.percent} label="Cursusvoortgang" />
          {current && <Link className="button secondary progress-action" to={exercisePath(current)}>{featuredStats.done ? 'Verder met de cursus' : 'Naar de eerste oefening'}<ArrowRight size={15} /></Link>}
        </div>
        <Link className="card export-shortcut" to="/instellingen#gegevens"><ArrowDownToLine size={18} /><span>Voortgang exporteren</span><ChevronRight size={15} /></Link>
      </section>
    </div>
    <footer className="page-footer"><span><Terminal size={16} />{config.name}</span><span>Open source · Linux draait lokaal</span></footer>
  </div>
}
