import { useEffect, useRef } from 'react'
import { ArrowDown, Copy, Play, Trash2 } from 'lucide-react'

export default function OutputPanel({ entries, status, onRun, onClear, onCopy }) {
  const scrollRef = useRef(null)

  useEffect(() => {
    const terminal = scrollRef.current
    if (terminal) terminal.scrollTop = terminal.scrollHeight
  }, [entries])

  return (
    <div className="terminal-panel">
      <div className="terminal-toolbar">
        <span className={`terminal-status terminal-status-${status.toLowerCase()}`}><span className="status-dot" /> SIMULATED · {status}</span>
        <div className="terminal-actions">
          <button type="button" onClick={onRun} title="Run simulated preview" aria-label="Run simulated preview"><Play size={12} /> Run</button>
          <button type="button" onClick={onCopy} title="Copy terminal output" aria-label="Copy terminal output"><Copy size={13} /></button>
          <button type="button" onClick={() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight }} title="Scroll to latest output" aria-label="Scroll to latest output"><ArrowDown size={13} /></button>
          <button type="button" onClick={onClear} title="Clear terminal" aria-label="Clear terminal"><Trash2 size={13} /></button>
        </div>
      </div>
      <div className="terminal-scroll" ref={scrollRef} role="log" aria-label="Simulated execution output" aria-live="polite">
        {entries.length ? entries.map((entry) => (
          <div className={`terminal-entry terminal-${entry.type}`} key={entry.id}>
            <time>{entry.time}</time>
            <span>{entry.text}</span>
          </div>
        )) : (
          <div className="empty-panel terminal-empty">
            <span>No output yet. Run the simulated preview to add sample output.</span>
          </div>
        )}
      </div>
    </div>
  )
}
