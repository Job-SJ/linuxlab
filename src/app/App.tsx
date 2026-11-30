import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { config } from '../config/app'
import { Layout } from './Layout'
import { Home } from '../features/courses/Home'
import { CoursesPage } from '../features/courses/CoursesPage'
import { CoursePage } from '../features/courses/CoursePage'
import { ExercisePage } from '../features/exercises/ExercisePage'
import { Playground } from '../features/playground/Playground'
import { SettingsPage } from '../features/progress/SettingsPage'
import { PersistenceProvider } from '../features/progress/PersistenceProvider'

function ScrollToPage() {
  const { pathname, hash } = useLocation()
  useEffect(() => { if (!hash) window.scrollTo(0, 0) }, [pathname, hash])
  return null
}

export function App() {
  return <PersistenceProvider>
    <BrowserRouter basename={config.base}>
      <ScrollToPage />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="cursussen" element={<CoursesPage />} />
          <Route path="cursussen/:courseId" element={<CoursePage />} />
          <Route path="oefeningen/:courseId/:moduleId/:exerciseId" element={<ExercisePage />} />
          {config.features.playground && <Route path="speeltuin" element={<Playground />} />}
          <Route path="instellingen" element={<SettingsPage />} />
          <Route path="*" element={<div className="page"><h1 className="page-title">Pagina niet gevonden</h1><Link to="/" className="text-link">Naar overzicht</Link></div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  </PersistenceProvider>
}
