import { useMemo, useState } from 'react'
import { AlertCircle, AlertTriangle, Info, Trash2 } from 'lucide-react'

const filters = [
  { id: 'all', label: 'All' },
  { id: 'error', label: 'Errors' },
  { id: 'warning', label: 'Warnings' },
  { id: 'information', label: 'Info' },
]

const severityIcons = {
  error: AlertCircle,
  warning: AlertTriangle,
  information: Info,
}

export default function ErrorPanel({ diagnostics, files, selectedId, onSelect, onClear }) {
  const [filter, setFilter] = useState('all')
  const fileNames = useMemo(() => new Map(files.map((file) => [file.id, file.name])), [files])
  const visibleDiagnostics = diagnostics.filter((item) => filter === 'all' || item.severity === filter)

  return (
    <div className="diagnostics-panel">
      <div className="diagnostics-toolbar">
        <div className="diagnostics-filters" role="group" aria-label="Filter diagnostics by severity">
          {filters.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className={filter === id ? 'selected' : ''}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}{id === 'all' ? ` ${diagnostics.length}` : ` ${diagnostics.filter((item) => item.severity === id).length}`}
            </button>
          ))}
        </div>
        <span className="panel-spacer" />
        <span className="local-badge">MOCK DIAGNOSTICS</span>
        <button type="button" className="assembly-action" onClick={onClear} title="Clear diagnostics" aria-label="Clear diagnostics"><Trash2 size={13} /></button>
      </div>
      <div className="diagnostics-list">
        {visibleDiagnostics.length ? visibleDiagnostics.map((item) => {
          const Icon = severityIcons[item.severity] || Info
          return (
            <button
              type="button"
              key={item.id}
              className={`diagnostic-row severity-${item.severity}${selectedId === item.id ? ' selected' : ''}`}
              onClick={() => onSelect(item)}
              title="Open the file at this sample diagnostic location"
            >
              <Icon size={15} aria-hidden="true" />
              <span className="diagnostic-details">
                <span className="diagnostic-message">{item.message}</span>
                <span className="diagnostic-location">
                  {fileNames.get(item.fileId) || 'Missing file'}:{item.line}:{item.column}
                  {item.code && <span className="diagnostic-code">{item.code}</span>}
                </span>
              </span>
            </button>
          )
        }) : (
          <div className="empty-panel">
            <span>{diagnostics.length ? 'No diagnostics match this filter.' : 'No diagnostics. Mock diagnostics can be restored by resetting the project.'}</span>
          </div>
        )}
      </div>
      <p className="diagnostic-disclaimer">Sample diagnostics only. No compiler analysis has been run.</p>
    </div>
  )
}
