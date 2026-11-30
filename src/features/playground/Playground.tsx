import { RefreshCw, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Confirm } from '../../components/Confirm'
import { useRuntime } from '../../runtime'
import { TerminalPanel } from '../terminal/TerminalPanel'

const commands = [
  ['pwd', 'Toon de huidige map.'], ['ls -la', 'Bekijk bestanden en verborgen namen.'],
  ['cd ~', 'Ga naar je thuismap.'], ['cat bestand', 'Lees de inhoud van een bestand.'],
  ['uname -a', 'Bekijk informatie over de Linux-kernel.'], ['clear', 'Maak het terminalscherm leeg.'],
]

export function Playground() {
  const { runtime, state } = useRuntime('playground')
  const [notice, setNotice] = useState('')
  const busy = !['ready', 'idle', 'error'].includes(state.status)

  async function manage(action: 'restart' | 'reset') {
    setNotice('')
    try {
      await runtime[action]()
      setNotice(action === 'reset' ? 'De playground is gereset.' : 'De playground is opnieuw gestart.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : String(error))
    }
  }

  return <div className="page playground-page">
    <div className="page-heading">
      <h1 className="page-title">Playground</h1>
      <div className="flex flex-wrap gap-2">
        <button className="button secondary" disabled={state.status !== 'ready'} onClick={() => { void manage('restart') }}><RefreshCw size={16} />Herstarten</button>
        <Confirm title="Playground resetten?" description="Alle Linux-bestanden in de playground worden verwijderd." action="Reset playground" disabled={busy} onConfirm={() => { void manage('reset') }}><RotateCcw size={16} />Resetten</Confirm>
      </div>
    </div>
    {notice && <p role="status" className="notice">{notice}</p>}
    <div className="playground-grid">
      <TerminalPanel runtime={runtime} state={state} multiple />
      <aside className="command-reference">
        <h2>Commando’s</h2>
        <dl>{commands.map(([command, description]) => <div key={command}><dt><code>{command}</code></dt><dd>{description}</dd></div>)}</dl>
      </aside>
    </div>
  </div>
}
