import { BookOpen, ChevronDown, ChevronRight, ExternalLink, Github, LayoutGrid, Menu, Moon, PanelLeftClose, PanelLeftOpen, Settings, Sun, Terminal, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { config } from '../config/app'
import { coursePath, exercisePath, findCourse, findExercise } from '../features/courses/catalog'
import { usePersistence } from '../features/progress/context'

export function Layout() {
  const location = useLocation()
  const { progress, theme, updatePreferences, storageError } = usePersistence()
  const [section, courseId, moduleId] = location.pathname.split('/').filter(Boolean)
  const workspace = section === 'oefeningen'
  const exercise = workspace ? findExercise(location.pathname.slice('/oefeningen/'.length)) : undefined
  const selectedCourse = workspace || section === 'cursussen' ? findCourse(courseId) : undefined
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

  return <div className={`app-shell ${workspace ? 'workspace-shell' : ''} ${workspace && !sidebar ? 'sidebar-collapsed' : ''}`}>
    <a className="skip-link" href="#main">Naar inhoud</a>
    {mobile && <button className="mobile-backdrop" onClick={closeMenu} aria-label="Sluit navigatie" tabIndex={-1} />}
    <aside id="main-navigation" className={`sidebar ${mobile ? 'mobile-open' : ''}`}>
      <div className="sidebar-brand">
        <Brand />
        <button className="icon-button mobile-close" ref={closer} onClick={closeMenu} aria-label="Sluit navigatie"><X size={20} /></button>
      </div>
      <nav aria-label="Hoofdnavigatie" className="sidebar-nav">
        <NavLink end to="/" className="nav-link"><LayoutGrid size={18} aria-hidden="true" />Overzicht</NavLink>
        <NavLink to="/cursussen" className={({ isActive }) => `nav-link ${isActive || workspace ? 'active' : ''}`}><BookOpen size={18} aria-hidden="true" />Cursussen</NavLink>
        {config.features.playground && <NavLink to="/speeltuin" className="nav-link"><Terminal size={18} aria-hidden="true" />Playground</NavLink>}
        <NavLink to="/instellingen" className="nav-link"><Settings size={18} aria-hidden="true" />Instellingen</NavLink>
        <a href={config.repository} target="_blank" rel="noreferrer" className="nav-link github-link"><Github size={18} aria-hidden="true" />GitHub<ExternalLink size={13} className="nav-external" aria-hidden="true" /><span className="sr-only"> (opent in een nieuw tabblad)</span></a>
      </nav>
      {workspace && selectedCourse && <nav aria-label="Cursusnavigatie" className="sidebar-modules">
        <Link to={coursePath(selectedCourse)} className="sidebar-course-title">{selectedCourse.title}</Link>
        {selectedCourse.modules.map((module) => <details key={module.id} open={module.id === moduleId || undefined}>
          <summary><ChevronDown size={14} aria-hidden="true" />{module.title}</summary>
          {module.exercises.map((item) => <NavLink className="exercise-nav-link" to={exercisePath(item)} key={item.key}>
            <span className={progress.completed[item.key] ? 'completed-mini' : 'empty-mini'} aria-hidden="true" />{item.title}
          </NavLink>)}
        </details>)}
      </nav>}
    </aside>
    <div className="app-main">
      <header className="topbar">
        <div className="topbar-start">
          <button className="icon-button mobile-menu" ref={menu} aria-label="Open navigatie" aria-expanded={mobile} aria-controls="main-navigation" onClick={() => setMobile(true)}><Menu size={21} /></button>
          {workspace && <button className="icon-button desktop-collapse" aria-label={sidebar ? 'Verberg cursusnavigatie' : 'Toon cursusnavigatie'} aria-expanded={sidebar} aria-controls="main-navigation" onClick={() => setSidebar(!sidebar)}>
            {sidebar ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
          </button>}
          {selectedCourse && <nav aria-label="Broodkruimelpad" className="breadcrumbs">
            <Link to="/cursussen">Cursussen</Link><ChevronRight size={13} aria-hidden="true" />
            {exercise ? <><Link to={coursePath(selectedCourse)}>{selectedCourse.title}</Link><ChevronRight size={13} aria-hidden="true" /><span aria-current="page">{exercise.title}</span></>
              : <span aria-current="page">{selectedCourse.title}</span>}
          </nav>}
        </div>
        <button className="icon-button theme-toggle" aria-label={theme === 'dark' ? 'Gebruik licht thema' : 'Gebruik donker thema'} onClick={() => updatePreferences((value) => ({ ...value, theme: theme === 'dark' ? 'light' : 'dark' }))}>
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </header>
      {storageError && <div className="storage-alert" role="alert">Opslaan in je browser is mislukt. Controleer of er vrije opslagruimte is.</div>}
      <main id="main" tabIndex={-1}><Outlet /></main>
    </div>
  </div>
}
