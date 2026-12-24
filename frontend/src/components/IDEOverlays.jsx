import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FileCode2, Folder, Search, X } from 'lucide-react'

export function FileOperationDialog({ mode, node, parentName, onClose, onSubmit }) {
  const [name, setName] = useState(mode === 'rename' ? node?.name || '' : '')
  const [error, setError] = useState('')
  const inputRef = useRef(null)
  const title = mode === 'rename' ? `Rename ${node?.type}` : `New ${mode}`

  useEffect(() => inputRef.current?.focus(), [])

  const submit = (event) => {
    event.preventDefault()
    try {
      onSubmit(name)
      onClose()
    } catch (operationError) {
      setError(operationError.message)
      inputRef.current?.focus()
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="phase3-form" onSubmit={submit}>
        <p>{mode === 'rename' ? `Rename “${node?.name}”.` : `Create inside ${parentName || 'PEGASUS PROJECT'}.`}</p>
        <label>
          <span>{mode === 'folder' ? 'Folder name' : 'File name'}</span>
          <input ref={inputRef} value={name} onChange={(event) => { setName(event.target.value); setError('') }} maxLength={120} />
        </label>
        {error && <p className="dialog-error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" className="secondary-action" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-action">{mode === 'rename' ? 'Rename' : 'Create'}</button>
        </div>
      </form>
    </Modal>
  )
}

export function DeleteConfirmation({ node, affectedCount, onClose, onConfirm }) {
  return (
    <Modal title={`Delete ${node?.type}`} onClose={onClose}>
      <div className="phase3-form">
        <p>Delete “{node?.name}”{node?.type === 'folder' ? ` and its ${affectedCount} file${affectedCount === 1 ? '' : 's'}` : ''}? This cannot be undone.</p>
        <div className="dialog-actions">
          <button type="button" className="secondary-action" onClick={onClose}>Cancel</button>
          <button type="button" className="danger-action" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </Modal>
  )
}

export function QuickOpenDialog({ files, onClose, onSelect }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  useEffect(() => inputRef.current?.focus(), [])
  const filtered = files.filter((file) => `${file.name} ${file.path}`.toLowerCase().includes(query.toLowerCase()))

  return (
    <Modal title="Go to File" onClose={onClose} className="quick-open-modal">
      <div className="quick-open-content">
        <label className="quick-open-input">
          <Search size={16} aria-hidden="true" />
          <input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search files by name or path..." />
        </label>
        <div className="quick-open-results">
          {filtered.map((file) => (
            <button type="button" key={file.id} onClick={() => onSelect(file.id)}>
              {file.type === 'folder' ? <Folder size={15} /> : <FileCode2 size={15} />}
              <span>{file.name}</span><small>{file.path}</small>
            </button>
          ))}
          {filtered.length === 0 && <p>No matching files.</p>}
        </div>
        <div className="quick-open-hint">Select a file to open · Esc to close</div>
      </div>
    </Modal>
  )
}

export function PreferencesDialog({ settings, onChange, onClose, onReset }) {
  return (
    <Modal title="Editor settings" onClose={onClose}>
      <div className="phase3-form preferences-form">
        <label><span>Font size</span><select value={settings.fontSize} onChange={(event) => onChange({ ...settings, fontSize: Number(event.target.value) })}>{[12, 13, 14, 15, 16, 18, 20].map((size) => <option key={size} value={size}>{size}px</option>)}</select></label>
        <label><span>Tab size</span><select value={settings.tabSize} onChange={(event) => onChange({ ...settings, tabSize: Number(event.target.value) })}>{[2, 4, 8].map((size) => <option key={size} value={size}>{size} spaces</option>)}</select></label>
        <label><span>Word wrap</span><select value={settings.wordWrap} onChange={(event) => onChange({ ...settings, wordWrap: event.target.value })}><option value="off">Off</option><option value="on">On</option></select></label>
        <label className="setting-checkbox"><input type="checkbox" checked={settings.minimapEnabled} onChange={(event) => onChange({ ...settings, minimapEnabled: event.target.checked })} /> Show minimap</label>
        <label className="setting-checkbox"><input type="checkbox" checked={settings.lineNumbers} onChange={(event) => onChange({ ...settings, lineNumbers: event.target.checked })} /> Show line numbers</label>
        <div className="dialog-actions">
          <button type="button" className="secondary-action" onClick={onReset}>Reset project</button>
          <button type="button" className="primary-action" onClick={onClose}>Done</button>
        </div>
      </div>
    </Modal>
  )
}

export function ConfirmationDialog({ title, message, confirmLabel, confirmClass = 'danger-action', onClose, onConfirm }) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="phase3-form">
        <p>{message}</p>
        <div className="dialog-actions">
          <button type="button" className="secondary-action" autoFocus onClick={onClose}>Cancel</button>
          <button type="button" className={confirmClass} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </Modal>
  )
}

export function UnsavedChangesDialog({ fileName, onCancel, onDiscard, onSave }) {
  return (
    <Modal title="Unsaved changes" onClose={onCancel}>
      <div className="phase3-form">
        <p>Save changes to {fileName} before closing?</p>
        <div className="dialog-actions">
          <button type="button" className="secondary-action" autoFocus onClick={onCancel}>Cancel</button>
          <button type="button" className="danger-action" onClick={onDiscard}>Discard</button>
          <button type="button" className="primary-action" onClick={onSave}>Save</button>
        </div>
      </div>
    </Modal>
  )
}

export function InformationDialog({ title, children, onClose }) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="phase3-form">
        <p>{children}</p>
        <div className="dialog-actions"><button type="button" className="primary-action" onClick={onClose}>Done</button></div>
      </div>
    </Modal>
  )
}

function Modal({ title, onClose, className = '', children }) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeRef.current()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return createPortal(
    <div className="modal-backdrop phase3-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className={`modal-card phase3-modal ${className}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-heading">
          <h2>{title}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={16} /></button>
        </div>
        {children}
      </section>
    </div>,
    document.body,
  )
}
