import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Maximize2, Minus, Settings, X } from 'lucide-react'

const menus = [
  { label: 'File', actions: [['New File  Ctrl+N', 'new-file'], ['New Folder  Ctrl+Shift+N', 'new-folder'], ['Save  Ctrl+S', 'save-file'], ['Open File  Ctrl+O', 'quick-open'], ['Quick Open  Ctrl+P', 'quick-open'], ['Close Tab  Ctrl+W', 'close-file'], ['Reset Project', 'reset-project']] },
  { label: 'Edit', actions: [['Undo  Ctrl+Z', 'undo'], ['Redo  Ctrl+Shift+Z', 'redo'], ['Find  Ctrl+F', 'find'], ['Replace  Ctrl+H', 'replace'], ['Select All', 'select-all']] },
  { label: 'View', actions: [['Toggle Explorer', 'toggle-explorer'], ['Toggle Assistant', 'toggle-ai'], ['Toggle Bottom Panel', 'toggle-bottom'], ['Toggle Focus Mode', 'toggle-focus']] },
  { label: 'Run', actions: [['Run Mock Preview  Ctrl+Enter', 'run']] },
  { label: 'Tools', actions: [['Toggle Debug Panels', 'toggle-debug'], ['Editor Settings', 'settings']] },
  { label: 'AI Assistant', actions: [['Toggle Assistant', 'toggle-ai'], ['Clear Chat', 'clear-chat']] },
  { label: 'Help', actions: [['About PEGASUS', 'about']] },
]

export default function Navbar({ onAction, focusMode }) {
  const [activeMenu, setActiveMenu] = useState('')
  const topMenuRef = useRef(null)

  useEffect(() => {
    if (!activeMenu) return undefined
    const closeOnOutsideClick = (event) => {
      if (!topMenuRef.current?.contains(event.target)) setActiveMenu('')
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setActiveMenu('')
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [activeMenu])

  const chooseAction = (action) => {
    onAction(action)
    setActiveMenu('')
  }

  return (
    <header className="topbar">
      <div className="brand">
        <img className="brand-mark" src="/assets/pegasus-mark.svg" alt="" />
        <div className="brand-copy">
          <div className="brand-name">PEGASUS</div>
          <div className="brand-sub">8086 ASSEMBLY IDE</div>
        </div>
      </div>
      <nav className="top-menu" aria-label="Main menu" ref={topMenuRef}>
        {menus.map(({ label, actions }) => (
          <div className="menu-group" key={label}>
            <button
              className={`menu-item${activeMenu === label ? ' selected' : ''}`}
              aria-haspopup="menu"
              aria-expanded={activeMenu === label}
              onClick={() => setActiveMenu((current) => current === label ? '' : label)}
            >
              {label}<ChevronDown size={12} aria-hidden="true" />
            </button>
            {activeMenu === label && (
              <div className="menu-popover" role="menu" aria-label={`${label} menu`}>
                {actions.map(([title, action]) => (
                  <button key={action} role="menuitem" onClick={() => chooseAction(action)}>{title}</button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
      <div className="top-right">
        <span className="connection"><i aria-hidden="true" />8086 Preview <span className="mock-label">MOCK</span></span>
        <span className="top-divider" aria-hidden="true" />
        <button className="icon-btn" title="Editor settings" aria-label="Editor settings" onClick={() => chooseAction('settings')}>
          <Settings size={18} />
        </button>
        <button className="window-btn" title="Hide bottom panel" aria-label="Hide or show bottom panel" onClick={() => chooseAction('toggle-bottom')}>
          <Minus size={16} />
        </button>
        <button className={`window-btn${focusMode ? ' selected' : ''}`} title={focusMode ? 'Exit focus mode' : 'Enter focus mode'} aria-label={focusMode ? 'Exit focus mode' : 'Enter focus mode'} onClick={() => chooseAction('toggle-focus')}>
          <Maximize2 size={15} />
        </button>
        <button className="window-btn close-window-btn" title="Close active editor tab" aria-label="Close active editor tab" onClick={() => chooseAction('close-file')}>
          <X size={16} />
        </button>
      </div>
    </header>
  )
}
