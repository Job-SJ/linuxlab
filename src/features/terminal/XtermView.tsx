import { Terminal, type ITheme } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import { useEffect, useRef } from 'react'
import { usePersistence } from '../progress/context'
import type { LinuxRuntime } from '../../runtime/types'

const themes: Record<string, ITheme> = {
  graphite: { background: '#101314', foreground: '#d5ded6', cursor: '#b7ef80', selectionBackground: '#364835', green: '#a9e676', brightGreen: '#c2f596', black: '#111414', white: '#d5ded6' },
  midnight: { background: '#101629', foreground: '#dbe6fe', cursor: '#9cbcff', selectionBackground: '#344674', green: '#9ce7ba' },
  light: { background: '#f6f8f3', foreground: '#252d25', cursor: '#355b1c', selectionBackground: '#c5d5af', black: '#252d25', green: '#3f741d', white: '#526449' },
}
const mono = '"Geist Mono Variable", ui-monospace, monospace'

function readOutput(term: Terminal) {
  const buffer = term.buffer.normal
  const lines: string[] = []
  // Capture visible history only when the user explicitly asks.
  for (let index = Math.max(0, buffer.length - 400); index < buffer.length; index++) {
    const line = buffer.getLine(index)
    if (!line) continue
    const next = buffer.getLine(index + 1)
    const text = line.translateToString(!next?.isWrapped)
    if (line.isWrapped && lines.length) lines[lines.length - 1] += text
    else lines.push(text)
  }
  return lines.join('\n').trimEnd()
}

export function XtermView({ runtime, cwd, captureRef, onActive }: {
  runtime: LinuxRuntime
  cwd?: string
  captureRef?: { current: (() => string) | null }
  onActive: (active: boolean) => void
}) {
  const { preferences } = usePersistence()
  const host = useRef<HTMLDivElement>(null)
  const xterm = useRef<Terminal | null>(null)
  const fitTerm = useRef<FitAddon | null>(null)
  const appearance = useRef(preferences)
  useEffect(() => {
    appearance.current = preferences
    if (!xterm.current) return
    xterm.current.options.fontSize = preferences.fontSize
    xterm.current.options.theme = themes[preferences.terminal]
    fitTerm.current?.fit()
  }, [preferences])

  useEffect(() => {
    const element = host.current
    if (!element) return
    const term = new Terminal({
      fontFamily: mono,
      fontSize: appearance.current.fontSize,
      theme: themes[appearance.current.terminal],
      cursorBlink: true,
      scrollback: 1500,
      convertEol: false,
      screenReaderMode: true,
    })
    const fit = new FitAddon()
    term.loadAddon(fit)
    term.open(element)
    xterm.current = term
    fitTerm.current = fit
    if (captureRef) captureRef.current = () => readOutput(term)
    const resize = () => {
      if (element.clientWidth > 0 && element.clientHeight > 0) fit.fit()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    void document.fonts.ready.then(() => { if (!disposed) resize() })
    let disposed = false
    let current: Awaited<ReturnType<LinuxRuntime['terminal']>> | undefined
    let connecting = false
    const disposables = [
      term.onData((input) => {
        if (current) void current.write(input).catch(() => undefined)
        else if (input === '\r') void connect()
      }),
      term.onResize(({ cols, rows }) => current?.resize(cols, rows)),
    ]

    term.attachCustomKeyEventHandler((event) => {
      if (event.type !== 'keydown') return true
      const shortcut = (event.ctrlKey && event.shiftKey) || event.metaKey
      if (!shortcut) return true
      if (event.key.toLowerCase() === 'c' && term.hasSelection()) {
        event.preventDefault()
        void navigator.clipboard?.writeText(term.getSelection()).catch(() => undefined)
        return false
      }
      if (event.key.toLowerCase() === 'v' && event.ctrlKey && event.shiftKey && navigator.clipboard) {
        event.preventDefault()
        void navigator.clipboard.readText().then((text) => term.paste(text)).catch(() => undefined)
        return false
      }
      return true
    })

    const connect = async () => {
      if (connecting || disposed || current) return
      connecting = true
      try {
        const session = await runtime.terminal(term.cols, term.rows, cwd)
        if (disposed) { session.close(); return }
        current = session
        session.resize(term.cols, term.rows)
        onActive(true)
        const drained = session.output.pipeTo(new WritableStream<Uint8Array>({
          write: (chunk) => new Promise<void>((resolve) => {
            if (disposed) resolve()
            else term.write(chunk, resolve)
          }),
        })).catch(() => undefined)
        void session.ended.then(async () => {
          await drained
          if (disposed) return
          current = undefined
          onActive(false)
          term.writeln('\r\nSessie gesloten. Druk op Enter voor een nieuwe shell.')
        })
      } catch (error) {
        if (!disposed) term.writeln(`\r\nDe shell kon niet starten: ${String(error)}\r\nDruk op Enter om opnieuw te verbinden.`)
      } finally {
        connecting = false
      }
    }
    void connect()
    return () => {
      disposed = true
      onActive(false)
      if (captureRef) captureRef.current = null
      current?.close()
      observer.disconnect()
      disposables.forEach((item) => item.dispose())
      xterm.current = null
      fitTerm.current = null
      term.dispose()
    }
  }, [runtime, cwd, captureRef, onActive])

  return <div className="xterm-host" ref={host} aria-label="Interactieve Linux-terminal" onClick={() => xterm.current?.focus()} />
}
