import { FileCode2, FileImage, FileText, Plus, X } from 'lucide-react'
import { detectLanguage } from '../utils/languageDetector'

function FileIcon({ name }) {
  if (/\.(png|jpe?g|gif|svg)$/i.test(name)) return <FileImage size={14} aria-hidden="true" />
  if (detectLanguage(name) === 'plaintext') return <FileText size={14} aria-hidden="true" />
  return <FileCode2 size={14} aria-hidden="true" />
}

export default function EditorTabs({ tabs, activeFileId, onSelect, onClose, onNewTab }) {
  return (
    <div className="editor-tabs" role="tablist" aria-label="Open editor files">
      {tabs.map(({ fileId, isDirty, node }) => (
        <div className={`editor-tab${activeFileId === fileId ? ' active' : ''}`} key={fileId}>
          <button
            type="button"
            role="tab"
            aria-selected={activeFileId === fileId}
            className="editor-tab-select"
            onClick={() => onSelect(fileId)}
            title={node.path}
          >
            <FileIcon name={node.name} />
            <span>{node.name}</span>
            {isDirty && <span className="dirty-dot tab-dirty-dot" title="Unsaved changes" aria-label="Unsaved changes">●</span>}
          </button>
          <button type="button" className="tab-close" onClick={() => onClose(fileId)} title={`Close ${node.name}`} aria-label={`Close ${node.name}`}>
            <X size={13} />
          </button>
        </div>
      ))}
      <button type="button" className="add-tab" title="Create new file" aria-label="Create new file" onClick={onNewTab}>
        <Plus size={16} />
      </button>
    </div>
  )
}
