import { Cpu, Download, HardDrive, Monitor, RotateCcw, Settings, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Confirm } from '../../components/Confirm'
import { config } from '../../config/app'
import { useRuntime } from '../../runtime'
import { downloadFile, markdownReport } from '../../services/export'
import { courses } from '../courses/catalog'
import { runtimeLabels } from '../terminal/TerminalPanel'
import { usePersistence } from './context'
import { exportProgress, freshProgress, importProgress, type Preferences, type Progress } from './storage'

function formatBytes(amount: number) {
  return amount < 1024 * 1024 ? `${Math.round(amount / 1024)} KiB` : `${(amount / (1024 * 1024)).toFixed(1)} MiB`
}

export function SettingsPage() {
  const { progress, preferences, updateProgress, updatePreferences } = usePersistence()
  const { runtime: course, state: courseState } = useRuntime('course')
  const { runtime: playground, state: playgroundState } = useRuntime('playground')
  const { hash } = useLocation()
  const picker = useRef<HTMLInputElement>(null)
  const importDialog = useRef<HTMLDialogElement>(null)
  const [staged, setStaged] = useState<Progress>()
  const [notice, setNotice] = useState('')
  const [storage, setStorage] = useState<StorageEstimate>()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash])
  useEffect(() => {
    void navigator.storage?.estimate().then(setStorage).catch(() => undefined)
  }, [notice])

  async function stageImport(file: File | undefined) {
    if (!file) return
    try {
      if (file.size > 2_000_000) throw new Error('Het voortgangsbestand is te groot.')
      setStaged(importProgress(await file.text()))
      importDialog.current?.showModal()
    } catch (error) {
      setNotice(error instanceof SyntaxError ? 'Het bestand bevat geen geldige JSON.' : error instanceof Error ? error.message : String(error))
    }
  }

  async function resetDisk(runtime: typeof course, name: string) {
    try {
      await runtime.reset()
      setNotice(`${name} is gereset.`)
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error))
    }
  }

  return <div className="page settings-page">
    <div className="page-heading"><div><span className="tile-icon"><Settings size={22} /></span><h1>Instellingen</h1><p>Pas je leeromgeving aan en beheer gegevens op dit apparaat.</p></div></div>
    {notice && <p className="notice" role="status">{notice}</p>}
    <section className="card settings-card" aria-labelledby="appearance-heading">
      <h2 id="appearance-heading"><Monitor size={19} /> Weergave</h2>
      <div className="settings-row"><label htmlFor="theme">Thema<small>Kleurenschema van {config.name}.</small></label>
        <select id="theme" value={preferences.theme} onChange={(event) => updatePreferences((value) => ({ ...value, theme: event.target.value as Preferences['theme'] }))}><option value="dark">Donker</option><option value="light">Licht</option></select>
      </div>
      <div className="settings-row"><label htmlFor="terminal-theme">Terminalkleuren<small>Het kleurenschema van de shell.</small></label>
        <select id="terminal-theme" value={preferences.terminal} onChange={(event) => updatePreferences((value) => ({ ...value, terminal: event.target.value as Preferences['terminal'] }))}><option value="graphite">Grafiet</option><option value="midnight">Middernacht</option><option value="light">Licht</option></select>
      </div>
      <div className="settings-row"><label htmlFor="terminal-font">Terminallettergrootte<small>De grootte geldt voor alle terminals.</small></label>
        <select id="terminal-font" value={preferences.fontSize} onChange={(event) => updatePreferences((value) => ({ ...value, fontSize: Number(event.target.value) }))}>
          {Array.from({ length: 13 }, (_, index) => index + 12).map((size) => <option key={size} value={size}>{size} px</option>)}
        </select>
      </div>
    </section>
    <section className="card settings-card" id="gegevens" aria-labelledby="data-heading">
      <h2 id="data-heading"><HardDrive size={19} /> Voortgang en opslag</h2>
      <p>Je voortgang en instellingen staan in lokale browseropslag. Linux-bestanden staan op aparte IndexedDB-schijven. Als je sitegegevens wist, verlies je beide.</p>
      {storage?.usage !== undefined && <div className="settings-row"><span>Opslaggebruik van deze site<small>Inclusief andere gegevens op hetzelfde domein.</small></span><strong>{formatBytes(storage.usage)}</strong></div>}
      <div className="settings-buttons">
        <button className="button secondary" onClick={() => downloadFile('linuxlab-voortgang.json', exportProgress(progress), 'application/json')}><Download size={16} />Exporteer JSON</button>
        <button className="button secondary" onClick={() => picker.current?.click()}><Upload size={16} />Importeer JSON</button>
        <button className="button secondary" onClick={() => downloadFile('linuxlab-rapport.md', markdownReport(courses, progress), 'text/markdown;charset=utf-8')}><Download size={16} />Exporteer Markdown</button>
        <input ref={picker} type="file" accept=".json,application/json" hidden onChange={(event) => {
          void stageImport(event.target.files?.[0])
          event.target.value = ''
        }} />
      </div>
      <p>Het rapport bevat opgeslagen antwoorden en terminaluitvoer die je zelf hebt vastgelegd.</p>
      <div className="settings-row"><span>Voortgang wissen<small>Verwijdert voltooiingen, antwoorden en vastgelegde uitvoer.</small></span>
        <Confirm title="Voortgang wissen?" description="Je voltooiingen, antwoorden en vastgelegde uitvoer worden gewist." action="Wis voortgang"
          onConfirm={() => { if (updateProgress(freshProgress)) setNotice('Je voortgang is gewist.') }}><RotateCcw size={16} />Wis voortgang</Confirm>
      </div>
    </section>
    <section className="card settings-card" id="runtime" aria-labelledby="runtime-heading">
      <h2 id="runtime-heading"><Cpu size={19} /> Linux-runtime</h2>
      <p>{config.runtime.distroLabel} · Unkernel {config.unkernelVersion} · v{config.version}</p>
      <div className="settings-row"><span>Cursusomgeving<small>{runtimeLabels[courseState.status]} · Gedeeld met alle oefeningen</small></span>
        <Confirm title="Cursusomgeving resetten?" description="Dit verwijdert alle Linux-bestanden uit de cursusomgeving. Je voortgang en antwoorden blijven bewaard."
          action="Reset cursusomgeving" disabled={!['ready', 'idle', 'error'].includes(courseState.status)} onConfirm={() => { void resetDisk(course, 'De cursusomgeving') }}><RotateCcw size={16} />Reset cursusomgeving</Confirm>
      </div>
      {config.features.playground && <div className="settings-row"><span>Speeltuin<small>{runtimeLabels[playgroundState.status]} · Eigen schijf</small></span>
        <Confirm title="Speeltuin resetten?" description="Dit verwijdert alle Linux-bestanden uit de speeltuin." action="Reset speeltuin"
          disabled={!['ready', 'idle', 'error'].includes(playgroundState.status)} onConfirm={() => { void resetDisk(playground, 'De speeltuin') }}><RotateCcw size={16} />Reset speeltuin</Confirm>
      </div>}
    <p className="settings-notices">
        <a className="text-link" href={`${config.base}runtime/THIRD-PARTY.md`}>Unkernel-licenties</a>
        <a className="text-link" href={`${config.base}runtime/THIRD-PARTY-APP.txt`}>Applicatielicenties</a>
      </p>
    </section>
    <dialog className="confirm" ref={importDialog} aria-label="Voortgang importeren?">
      <h2>Voortgang importeren?</h2><p>Het bestand vervangt de huidige voortgang, antwoorden en vastgelegde uitvoer.</p>
      <div className="flex flex-wrap justify-end gap-3">
        <form method="dialog"><button className="button secondary" autoFocus>Annuleren</button></form>
        <button className="button primary" onClick={() => {
          if (staged && updateProgress(() => staged)) setNotice('Voortgang geïmporteerd.')
          importDialog.current?.close()
          setStaged(undefined)
        }}>Importeer voortgang</button>
      </div>
    </dialog>
  </div>
}
