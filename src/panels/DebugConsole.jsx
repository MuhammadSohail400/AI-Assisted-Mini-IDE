import { useEffect, useRef } from 'react'
import { Pause, Play, RotateCcw, Square, Trash2, X } from 'lucide-react'

const statusDescriptions = {
  Idle: 'No simulated debug session is active.',
  Starting: 'Preparing a simulated debug session…',
  Running: 'Simulated debug session is running.',
  Paused: 'Simulated debug session is paused.',
  Stopped: 'Simulated debug session stopped.',
  Completed: 'Simulated debug session completed.',
}

export default function DebugConsole({
  status,
  messages,
  onStart,
  onPause,
  onResume,
  onStop,
  onRestart,
  onClear,
  onClose,
}) {
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages])

  const canStart = ['Idle', 'Stopped', 'Completed'].includes(status)

  return (
    <section className="debug-panel panel" aria-label="Debug console">
      <div className="panel-heading">
        <span><span className="panel-heading-icon">›_</span> DEBUG CONSOLE</span>
        <span className={`debug-status debug-status-${status.toLowerCase()}`}>{status}</span>
        <button type="button" onClick={onClose} title="Close debug console" aria-label="Close debug console"><X size={14} /></button>
      </div>
      <div className="debug-controls" role="group" aria-label="Simulated debug controls">
        <button type="button" onClick={onStart} disabled={!canStart} title="Start simulated debug session" aria-label="Start simulated debug session"><Play size={12} /></button>
        <button type="button" onClick={onPause} disabled={status !== 'Running'} title="Pause debug session" aria-label="Pause debug session"><Pause size={12} /></button>
        <button type="button" onClick={onResume} disabled={status !== 'Paused'} title="Resume debug session" aria-label="Resume debug session"><Play size={12} /></button>
        <button type="button" onClick={onStop} disabled={['Idle', 'Stopped', 'Completed'].includes(status)} title="Stop debug session" aria-label="Stop debug session"><Square size={12} /></button>
        <button type="button" onClick={onRestart} title="Restart debug session" aria-label="Restart debug session"><RotateCcw size={12} /></button>
        <button type="button" onClick={onClear} title="Clear debug console" aria-label="Clear debug console"><Trash2 size={12} /></button>
      </div>
      <div className="debug-console-content" ref={scrollRef} role="log" aria-label="Simulated debug messages" aria-live="polite">
        <p className="debug-state-message">{statusDescriptions[status]}</p>
        {messages.map((message) => (
          <div className={`debug-message debug-message-${message.type}`} key={message.id}>
            <time>{message.time}</time>
            <span>{message.text}</span>
          </div>
        ))}
      </div>
      <p className="panel-note">SIMULATED DEBUG SESSION · No debugger is connected.</p>
    </section>
  )
}
