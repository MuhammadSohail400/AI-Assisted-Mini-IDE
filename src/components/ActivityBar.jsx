import { Bot, Bug, Code2, Folder, Info, Play, Settings } from 'lucide-react'

const items = [
  { label: 'Editor', icon: Code2 },
  { label: 'Explorer', icon: Folder },
  { label: 'Run', icon: Play },
  { label: 'Debug', icon: Bug },
  { label: 'AI Assistant', icon: Bot },
]
const utilityItems = [
  { label: 'Settings', icon: Settings },
  { label: 'About', icon: Info },
]

export default function ActivityBar({ active, onChange }) {
  return (
    <aside className="activity-bar" aria-label="Activity bar">
      <div className="activity-main">
        {items.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            onClick={() => onChange(label)}
            className={`activity-item${active === label ? ' active' : ''}`}
            title={label}
            aria-label={label}
            aria-pressed={active === label}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <div className="activity-utilities">
        {utilityItems.map(({ label, icon: Icon }) => (
          <button key={label} type="button" onClick={() => onChange(label)} className="activity-item utility-item" title={label} aria-label={label}>
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </aside>
  )
}
