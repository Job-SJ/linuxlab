import { useRef, type ReactNode } from 'react'

export function Confirm({ title, description, action, children, onConfirm, disabled }: {
  title: string
  description: string
  action: string
  children: ReactNode
  onConfirm: () => void
  disabled?: boolean
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  return <>
    <button className="button secondary" disabled={disabled} onClick={() => dialog.current?.showModal()}>{children}</button>
    <dialog ref={dialog} className="confirm" aria-label={title}>
      <h2>{title}</h2>
      <p>{description}</p>
      <div className="flex flex-wrap justify-end gap-3">
        <form method="dialog"><button className="button secondary" autoFocus>Annuleren</button></form>
        <button className="button danger" onClick={() => { dialog.current?.close(); onConfirm() }}>{action}</button>
      </div>
    </dialog>
  </>
}
