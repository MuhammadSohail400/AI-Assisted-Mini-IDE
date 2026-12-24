import { AlertCircle, Cpu, Terminal, X } from 'lucide-react'
import AssemblyPanel from './AssemblyPanel'
import ErrorPanel from './ErrorPanel'
import OutputPanel from './OutputPanel'

const tabs = [
  { id: 'OUTPUT', icon: Terminal },
  { id: 'ERRORS', icon: AlertCircle },
  { id: 'ASSEMBLY OUTPUT', icon: Cpu },
]

export default function BottomPanel({
  active,
  setActive,
  outputEntries,
  executionStatus,
  diagnostics,
  files,
  selectedDiagnosticId,
  onSelectDiagnostic,
  onClearDiagnostics,
  onRun,
  onClearOutput,
  onCopyOutput,
  visible,
  onClose,
}) {
  if (!visible) return null

  return (
    <section className="bottom-main panel" aria-label="Output workspace">
      <div className="bottom-tabs" role="tablist" aria-label="Output views">
        {tabs.map(({ id, icon: Icon }) => (
          <button
            type="button"
            key={id}
            role="tab"
            aria-selected={active === id}
            className={active === id ? 'active' : ''}
            onClick={() => setActive(id)}
          >
            <Icon size={14} aria-hidden="true" />{id}
          </button>
        ))}
        <div className="panel-spacer" />
        <button type="button" className="plain-icon" onClick={onClose} title="Close output panel" aria-label="Close output panel"><X size={15} /></button>
      </div>
      <div className="bottom-content">
        {active === 'OUTPUT' && (
          <OutputPanel
            entries={outputEntries}
            status={executionStatus}
            onRun={onRun}
            onClear={onClearOutput}
            onCopy={onCopyOutput}
          />
        )}
        {active === 'ERRORS' && (
          <ErrorPanel
            diagnostics={diagnostics}
            files={files}
            selectedId={selectedDiagnosticId}
            onSelect={onSelectDiagnostic}
            onClear={onClearDiagnostics}
          />
        )}
        {active === 'ASSEMBLY OUTPUT' && <AssemblyPanel />}
      </div>
    </section>
  )
}
