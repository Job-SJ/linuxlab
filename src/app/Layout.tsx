import { BookOpen, ChevronDown, ChevronRight, CircleHelp, FlaskConical, Home, Menu, Moon, PanelLeftClose, PanelLeftOpen, Settings, Sun, Terminal, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { config } from '../config/app'
import { coursePath, courses, exercisePath, findCourse, findExercise } from '../features/courses/catalog'
import { usePersistence } from '../features/progress/context'

export function Layout() {
  const location = useLocation()
  const { progress, preferences, updatePreferences, storageError } = usePersistence()
  const parts = location.pathname.split('/').filter(Boolean)
  const workspace = parts[0] === 'oefeningen'
  const exercise = workspace ? findExercise(parts.slice(1).join('/')) : undefined
  const selectedCourse = (workspace || parts[0] === 'cursussen') ? findCourse(parts[1]) : undefined
  const [sidebar, setSidebar] = useState(true)
  const [mobile, setMobile] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const closer = useRef<HTMLButtonElement>(null)
  useEffect(() => { setMobile(false) }, [location.pathname])
  useEffect(() => {
    if (!mobile) return
    closer.current?.focus()
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobile(false)
        menu.current?.focus()
      }
    }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [mobile])

  function closeMenu() {
    setMobile(false)
    menu.current?.focus()
  }
  const title = selectedCourse ? selectedCourse.title
    : parts[0] === 'speeltuin' ? 'Speeltuin'
      : parts[0] === 'instellingen' ? 'Instellingen' : 'Overzicht'

  return <div className={`app-shell ${workspace && !sidebar ? 'sidebar-collapsed' : ''}`}>
    <a className="skip-link" href="#main">Naar inhoud</a>
    {mobile && <button className="mobile-backdrop" onClick={closeMenu} aria-label="Sluit navigatie" />}
    <aside id="main-navigation" className={`sidebar ${mobile ? 'mobile-open' : ''}`}>
      <div className="sidebar-brand">
        <Brand />
        <button className="icon-button mobile-close" ref={closer} onClick={closeMenu} aria-label="Sluit navigatie"><X size={19} /></button>
      </div>
      <nav aria-label="Hoofdnavigatie" className="sidebar-nav">
        <div className="nav-group">
          <p>WERKRUIMTE</p>
          <NavLink end to="/" className="nav-link"><Home size={17} />Overzicht</NavLink>
          {config.features.playground && <NavLink to="/speeltuin" className="nav-link"><FlaskConical size={17} />Speeltuin</NavLink>}
          <NavLink to="/instellingen" className="nav-link"><Settings size={17} />Instellingen</NavLink>
        </div>
        <div className="nav-group course-navigation">
          <p>CURSUSSEN</p>
          {courses.map((course) => <div key={course.id}>
            <Link to={coursePath(course)} className={`nav-link ${course.id === selectedCourse?.id ? 'active' : ''}`} aria-current={course.id === selectedCourse?.id && !workspace ? 'page' : undefined}>
              <BookOpen size={17} />{course.title}<ChevronRight size={14} className="nav-end" />
            </Link>
            {workspace && selectedCourse?.id === course.id && <div className="sidebar-modules">
              {course.modules.map((module) => <details key={module.id} open={module.id === parts[2] || undefined}>
                <summary><ChevronDown size={13} />{module.title}</summary>
                {module.exercises.map((item) => <NavLink className="exercise-nav-link" to={exercisePath(item)} key={item.key}>
                  <span className={progress.completed[item.key] ? 'completed-mini' : 'empty-mini'} />{item.title}
                </NavLink>)}
              </details>)}
            </div>}
          </div>)}
        </div>
      </nav>
      <div className="sidebar-bottom">
        <Link to="/instellingen#runtime" className="sidebar-note"><span className="sidebar-note-icon"><Terminal size={15} /></span>
          <span><strong>Linux in je browser</strong><small>Aangedreven door Unkernel</small></span><CircleHelp size={15} className="nav-end" />
        </Link>
        <span className="sidebar-version">{config.name.toUpperCase()} <span>v{config.version}</span></span>
      </div>
    </aside>
    <div className="app-main">
      <header className="topbar">
        <div className="breadcrumbs">
          <button className="icon-button mobile-menu" ref={menu} aria-label="Open navigatie" aria-expanded={mobile} aria-controls="main-navigation" onClick={() => setMobile(true)}><Menu size={20} /></button>
          {workspace && <button className="icon-button desktop-collapse" aria-label={sidebar ? 'Verberg cursusnavigatie' : 'Toon cursusnavigatie'} aria-expanded={sidebar} aria-controls="main-navigation" onClick={() => setSidebar(!sidebar)}>
            {sidebar ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
          </button>}
          <Link to="/" className="breadcrumb-home">{config.name}</Link>
          <ChevronRight size={13} className="muted shrink-0" />
          {workspace && selectedCourse
            ? <><Link to={coursePath(selectedCourse)}>{title}</Link><ChevronRight size={13} className="muted shrink-0" /><strong>{exercise?.title ?? 'Oefening'}</strong></>
            : <strong>{title}</strong>}
        </div>
        <div className="flex items-center gap-3">
          <span className="top-local"><span className="status-dot" /> Browseromgeving</span>
          <button className="icon-button theme-toggle" aria-label={preferences.theme === 'dark' ? 'Gebruik licht thema' : 'Gebruik donker thema'} onClick={() => updatePreferences((value) => ({ ...value, theme: value.theme === 'dark' ? 'light' : 'dark' }))}>
            {preferences.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>
      {storageError && <div className="storage-alert" role="alert">Opslaan in je browser is mislukt. Controleer of er vrije opslagruimte is.</div>}
      <main id="main" tabIndex={-1}><Outlet /></main>
    </div>
  </div>
}
