import { CircleAlert, LoaderCircle, Maximize, Minimize, Play, Plus, Terminal, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { config } from '../../config/app'
import { usePersistence } from '../progress/context'
import type { LinuxRuntime, RuntimeState } from '../../runtime/types'

const XtermView = lazy(() => import('./XtermView').then((module) => ({ default: module.XtermView })))

export const runtimeLabels = {
  idle: 'Uitgeschakeld',
  downloading: 'Downloaden',
  booting: 'Linux start op',
  ready: 'Online',
  resetting: 'Omgeving wordt herstart',
  error: 'Runtimefout',
}

function Loader({ children }: { children: string }) {
  return <div className="terminal-message" role="status"><LoaderCircle className="spin" size={24} /><p>{children}</p></div>
}

export function TerminalPanel({ runtime, state, cwd, blocked, preparing, onCapture, multiple = false }: {
  runtime: LinuxRuntime
  state: RuntimeState
  cwd?: string
  blocked?: string
  preparing?: boolean
  onCapture?: (text: string) => void
  multiple?: boolean
}) {
  const { preferences } = usePersistence()
  const captureRef = useRef<(() => string) | null>(null)
  const [active, setActive] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [tab, setTab] = useState(1)
  const [tabs, setTabs] = useState([1])
  const nextTab = useRef(2)
  const label = config.runtime.distro === 'debian' ? 'bash' : 'sh'
  const busy = state.status === 'downloading' || state.status === 'booting' || state.status === 'resetting'

  useEffect(() => {
    if (!fullscreen) return
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setFullscreen(false) }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [fullscreen])

  function closeTab(id: number) {
    const remaining = tabs.filter((item) => item !== id)
    if (tab === id) setTab(remaining[0] ?? 1)
    setTabs(remaining)
  }

  return <section data-terminal-palette={preferences.terminal} className={`terminal-panel ${fullscreen ? 'terminal-fullscreen' : ''}`} aria-label="Linux-terminal">
    <header className="terminal-bar">
      <div className="terminal-title"><Terminal size={17} /><strong>Terminal</strong><span className="terminal-shell">{config.runtime.distroLabel} · {label}</span></div>
      <div className="terminal-tools">
        <span className={`runtime-indicator ${state.status === 'ready' ? 'online' : ''}`} aria-live="polite"><span className="status-dot" />{runtimeLabels[state.status]}</span>
        <button className="icon-button" aria-label={fullscreen ? 'Volledig scherm sluiten' : 'Terminal op volledig scherm'} aria-pressed={fullscreen} onClick={() => setFullscreen(!fullscreen)}>
          {fullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
        </button>
      </div>
    </header>
    {multiple && state.status === 'ready' && <div className="terminal-tabs" aria-label="Terminalsessies">
      {tabs.map((id) => <div className={`terminal-tab ${tab === id ? 'selected' : ''}`} key={id}>
        <button onClick={() => setTab(id)} aria-pressed={tab === id}>{label} {id}</button>
        {tabs.length > 1 && <button aria-label={`Sluit sessie ${id}`} onClick={() => closeTab(id)}><X size={13} /></button>}
      </div>)}
      <button className="icon-button" disabled={tabs.length >= 4} aria-label="Nieuwe terminalsessie" onClick={() => {
        const id = nextTab.current++
        setTabs([...tabs, id])
        setTab(id)
      }}><Plus size={17} /></button>
    </div>}
    <div className={`terminal-body ${active ? 'has-shell' : ''}`}>
      {blocked ? <div className="terminal-message"><CircleAlert size={24} /><h3>Oefening niet beschikbaar</h3><p>{blocked}</p></div>
        : busy ? <Loader>{runtimeLabels[state.status] + '…'}</Loader>
          : state.status === 'error' || state.status === 'idle' ? <div className="terminal-message">
            <span className="terminal-idle-icon">{state.status === 'error' ? <CircleAlert size={25} /> : <Terminal size={27} />}</span>
            <h3>{state.status === 'error' ? 'Linux kon niet starten' : 'Start Linux'}</h3>
            <p>{state.status === 'error' ? state.message : `${config.runtime.distroLabel} draait lokaal in je browser. Bij de eerste start wordt de runtime gedownload.`}</p>
            <button className="button primary" onClick={() => { void runtime.initialize().catch(() => undefined) }}><Play size={16} />{state.status === 'error' ? 'Opnieuw proberen' : 'Linux starten'}</button>
          </div>
            : preparing ? <Loader>Oefenomgeving voorbereiden…</Loader>
              : <Suspense fallback={<Loader>Terminal laden…</Loader>}>
                {tabs.map((id) => <div className="terminal-session" hidden={tab !== id} key={id}><XtermView
                  runtime={runtime} cwd={cwd} captureRef={multiple ? undefined : captureRef} onActive={setActive}
                /></div>)}
              </Suspense>}
    </div>
    <footer className="terminal-footer">
      <span><span className="status-dot" /> {config.runtime.wisp ? 'Wisp geconfigureerd' : 'Gastnetwerk uit'}</span>
      {onCapture && <button className="terminal-capture" disabled={!active || Boolean(blocked) || preparing} onClick={() => {
        const text = captureRef.current?.()
        if (text) onCapture(text)
      }}>Uitvoer vastleggen</button>}
    </footer>
  </section>
}
