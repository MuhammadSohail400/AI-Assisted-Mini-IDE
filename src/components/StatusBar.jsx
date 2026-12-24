import { CircleCheck, Cpu } from 'lucide-react'

export default function StatusBar({ cursor, language, notice, tabSize = 4 }) {
  return (
    <footer className="statusbar">
      <div className="status-left">
        <strong>PEGASUS IDE</strong>
        <span>v1.0.0</span>
        <span className="status-separator" />
        <span className={`ready-status${notice?.includes('unavailable') || notice?.includes('full') ? ' storage-warning' : ''}`} title={notice || 'Ready'}>
          <CircleCheck size={13} /> {notice || 'Ready · local project'}
        </span>
      </div>
      <div className="status-right">
        <span>Ln {cursor.line}, Col {cursor.column}</span>
        <span>Spaces: {tabSize}</span>
        <span>UTF-8</span>
        <span>CRLF</span>
        <span className="status-language">{language.toUpperCase()}</span>
        <span className="status-separator" />
        <span className="status-chip"><Cpu size={13} /> 8086 Mode</span>
      </div>
    </footer>
  )
}
