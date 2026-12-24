import { useState } from 'react'
import { ChevronDown, ChevronRight, X } from 'lucide-react'

function VariableGroup({ title, expanded, onToggle, variables }) {
  const Chevron = expanded ? ChevronDown : ChevronRight
  return (
    <div className="variable-group">
      <button type="button" className="variable-group-heading" aria-expanded={expanded} onClick={onToggle}>
        <Chevron size={13} /> {title} <span>{variables.length}</span>
      </button>
      {expanded && (
        <table className="variables-table">
          <thead><tr><th>Name</th><th>Value</th><th>Type</th></tr></thead>
          <tbody>
            {variables.map((variable) => (
              <tr key={variable.name}>
                <td>{variable.name}<small>{variable.address}</small></td>
                <td>{variable.value}</td>
                <td>{variable.type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default function VariablesPanel({ status, debugStep, onClose }) {
  const [expanded, setExpanded] = useState({ local: true, global: false })
  const hasSession = ['Running', 'Paused', 'Completed'].includes(status)
  const localVariables = [
    { name: 'a', value: '20', type: 'int', address: '0x0010 · sample' },
    { name: 'b', value: '30', type: 'int', address: '0x0012 · sample' },
    { name: 'sum', value: '50', type: 'int', address: '0x0014 · sample' },
    { name: 'i', value: String(debugStep), type: 'int', address: '0x0016 · sample' },
  ]
  const globalVariables = [
    { name: 'demoRuns', value: '1', type: 'int', address: '0x0020 · sample' },
  ]

  return (
    <section className="variables-panel panel" aria-label="Variables">
      <div className="panel-heading">
        <span><span className="panel-heading-icon">◇</span> VARIABLES <span className="local-badge">SAMPLE</span></span>
        <button type="button" onClick={onClose} title="Close variables" aria-label="Close variables"><X size={14} /></button>
      </div>
      <div className="variables-content">
        {hasSession ? (
          <>
            <VariableGroup
              title="LOCAL VARIABLES"
              expanded={expanded.local}
              onToggle={() => setExpanded((current) => ({ ...current, local: !current.local }))}
              variables={localVariables}
            />
            <VariableGroup
              title="GLOBAL VARIABLES"
              expanded={expanded.global}
              onToggle={() => setExpanded((current) => ({ ...current, global: !current.global }))}
              variables={globalVariables}
            />
          </>
        ) : (
          <div className="empty-panel">Start a simulated debug session to inspect sample variables.</div>
        )}
      </div>
      <p className="panel-note">Illustrative values and addresses only; not program memory.</p>
    </section>
  )
}
