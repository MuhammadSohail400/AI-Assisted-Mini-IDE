import { Circle, Plus, Trash2, X } from 'lucide-react'

export default function BreakpointsPanel({
  breakpoints,
  files,
  activeFileId,
  onAdd,
  onToggle,
  onRemove,
  onClear,
  onNavigate,
  onClose,
}) {
  const names = new Map(files.map((file) => [file.id, file.name]))

  return (
    <section className="breakpoints-panel panel" aria-label="Breakpoints">
      <div className="panel-heading">
        <span><span className="panel-heading-icon">◇</span> BREAKPOINTS <span className="local-badge">{breakpoints.length}</span></span>
        <button type="button" onClick={onClose} title="Close breakpoints" aria-label="Close breakpoints"><X size={14} /></button>
      </div>
      <div className="breakpoint-actions">
        <button type="button" onClick={onAdd} disabled={!activeFileId} title="Add breakpoint at the editor cursor" aria-label="Add breakpoint at editor cursor"><Plus size={12} /> Add at cursor</button>
        <button type="button" onClick={onClear} disabled={!breakpoints.length} title="Clear all breakpoints" aria-label="Clear all breakpoints"><Trash2 size={12} /></button>
      </div>
      <div className="breakpoint-list">
        {breakpoints.length ? breakpoints.map((breakpoint) => (
          <div className={`breakpoint-item${breakpoint.enabled ? '' : ' disabled'}`} key={breakpoint.id}>
            <label className="breakpoint-toggle">
              <input
                type="checkbox"
                checked={breakpoint.enabled}
                onChange={() => onToggle(breakpoint.id)}
                aria-label={`${breakpoint.enabled ? 'Disable' : 'Enable'} breakpoint at ${names.get(breakpoint.fileId) || 'missing file'} line ${breakpoint.line}`}
              />
              <Circle size={10} aria-hidden="true" />
            </label>
            <button
              type="button"
              className="breakpoint-location"
              onClick={() => onNavigate(breakpoint)}
              title="Open this file at the breakpoint"
            >
              <span>{names.get(breakpoint.fileId) || 'Missing file'}</span>
              <span className="line-reference">:{breakpoint.line}</span>
            </button>
            <button type="button" className="breakpoint-remove" onClick={() => onRemove(breakpoint.id)} title="Remove breakpoint" aria-label={`Remove breakpoint at line ${breakpoint.line}`}><X size={12} /></button>
          </div>
        )) : (
          <div className="empty-panel">No breakpoints. Click an editor gutter or add one at the cursor.</div>
        )}
      </div>
      <p className="panel-note">Local editor markers only; no debugger is connected.</p>
    </section>
  )
}
