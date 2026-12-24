import { CaseSensitive, FilePlus2, FileText, Save, Settings2, WrapText } from 'lucide-react'

export default function EditorToolbar({ onFind, onReplace, onSave, onNewFile, onSettings, onToggleWrap, wordWrap }) {
  return (
    <div className="editor-toolbar" aria-label="Editor tools">
      <span className="editor-toolbar-label">EDITOR</span>
      <div className="editor-toolbar-actions">
        <button type="button" title="New file (Ctrl+N)" aria-label="New file" onClick={onNewFile}><FilePlus2 size={14} /></button>
        <button type="button" title="Save (Ctrl+S)" aria-label="Save file" onClick={onSave}><Save size={14} /></button>
        <span className="toolbar-divider" />
        <button type="button" title="Find (Ctrl+F)" aria-label="Find" onClick={onFind}><CaseSensitive size={15} /></button>
        <button type="button" title="Replace (Ctrl+H)" aria-label="Replace" onClick={onReplace}><FileText size={14} /></button>
        <button type="button" title={`Word wrap: ${wordWrap === 'on' ? 'on' : 'off'}`} aria-label="Toggle word wrap" className={wordWrap === 'on' ? 'toolbar-selected' : ''} onClick={onToggleWrap}><WrapText size={14} /></button>
        <button type="button" title="Editor settings" aria-label="Editor settings" onClick={onSettings}><Settings2 size={14} /></button>
      </div>
    </div>
  )
}
