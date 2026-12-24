import { useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileImage,
  FileText,
  Folder,
  FolderPlus,
  MoreHorizontal,
  RefreshCw,
  X,
} from 'lucide-react'
import { findNode, findParent } from '../utils/fileHelpers'
import { detectLanguage } from '../utils/languageDetector'
import { FileOperationDialog } from './IDEOverlays'

function FileIcon({ name }) {
  if (/\.(png|jpe?g|gif|svg)$/i.test(name)) return <FileImage size={15} aria-hidden="true" />
  if (detectLanguage(name) === 'plaintext') return <FileText size={15} aria-hidden="true" />
  return <FileCode2 size={15} aria-hidden="true" />
}

export default function Explorer({
  tree,
  tabs,
  activeFileId,
  selectedFolderId,
  onOpen,
  onSelectFolder,
  onCloseTab,
  onCreate,
  onRename,
  onDelete,
  onResetProject,
  style,
}) {
  const [expanded, setExpanded] = useState(() => new Set([tree.id, ...tree.children.filter((node) => node.type === 'folder').map((node) => node.id)]))
  const [context, setContext] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [showActions, setShowActions] = useState(false)
  const menuRef = useRef(null)
  const menuButtonRef = useRef(null)

  useEffect(() => {
    if (!context) return undefined
    const closeOnOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target) && !menuButtonRef.current?.contains(event.target)) setContext(null)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setContext(null)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [context])

  useEffect(() => {
    if (!showActions) return undefined
    const closeOnOutsideClick = (event) => {
      if (!menuButtonRef.current?.parentElement?.contains(event.target)) setShowActions(false)
    }
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setShowActions(false)
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [showActions])

  useEffect(() => {
    if (!activeFileId) return
    const ancestorIds = []
    let parent = findParent(tree, activeFileId)
    while (parent) {
      ancestorIds.push(parent.id)
      parent = findParent(tree, parent.id)
    }
    setExpanded((current) => {
      if (ancestorIds.every((id) => current.has(id))) return current
      return new Set([...current, ...ancestorIds])
    })
  }, [activeFileId, tree])

  const toggleFolder = (id) => {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const openContextMenu = (event, node) => {
    event.preventDefault()
    setShowActions(false)
    setContext({
      nodeId: node.id,
      x: Math.min(event.clientX, window.innerWidth - 205),
      y: Math.min(event.clientY, window.innerHeight - 210),
    })
  }

  const createAt = (type, node) => {
    const parentId = node.type === 'folder' ? node.id : findParent(tree, node.id)?.id
    setContext(null)
    setShowActions(false)
    setDialog({ mode: type, parentId })
  }

  const beginRename = (node) => {
    setContext(null)
    setDialog({ mode: 'rename', nodeId: node.id })
  }

  const beginDelete = (node) => {
    setContext(null)
    setDialog(null)
    onDelete(node.id)
  }

  const submitFileDialog = (name) => {
    if (dialog.mode === 'rename') onRename(dialog.nodeId, name)
    else {
      const node = onCreate(dialog.parentId || tree.id, dialog.mode, name)
      if (node.type === 'folder') setExpanded((current) => new Set(current).add(node.id))
      if (node.type === 'file') onOpen(node.id)
    }
  }

  const selectedNode = context ? findNode(tree, context.nodeId) : null
  const fileTabs = tabs.map((tab) => ({ ...tab, node: findNode(tree, tab.fileId) })).filter((tab) => tab.node?.type === 'file')

  const renderNode = (node, depth = 0) => {
    if (node.type === 'folder') {
      const isExpanded = expanded.has(node.id)
      return (
        <div key={node.id}>
          <div className={`tree-node-row${context?.nodeId === node.id ? ' context-target' : ''}`} onContextMenu={(event) => openContextMenu(event, node)}>
            <button
              type="button"
              className={`tree-folder${selectedFolderId === node.id ? ' selected-folder' : ''}`}
              style={{ paddingLeft: `${6 + depth * 13}px` }}
              aria-expanded={isExpanded}
              onClick={() => { toggleFolder(node.id); onSelectFolder(node.id) }}
              onContextMenu={(event) => openContextMenu(event, node)}
            >
              {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              <Folder size={16} className="folder-icon" aria-hidden="true" />
              <span>{node.name}</span>
            </button>
          </div>
          {isExpanded && node.children.map((child) => renderNode(child, depth + 1))}
        </div>
      )
    }

    return (
      <div className={`tree-node-row${activeFileId === node.id ? ' context-target' : ''}`} key={node.id} onContextMenu={(event) => openContextMenu(event, node)}>
        <button
          type="button"
          className={`tree-file${activeFileId === node.id ? ' selected' : ''}`}
          style={{ paddingLeft: `${25 + depth * 13}px` }}
          onClick={() => onOpen(node.id)}
          onContextMenu={(event) => openContextMenu(event, node)}
          title={node.path}
        >
          <FileIcon name={node.name} />
          <span>{node.name}</span>
        </button>
      </div>
    )
  }

  return (
    <aside className="explorer panel" aria-label="File explorer" style={style}>
      <div className="panel-heading">
        <span>EXPLORER</span>
        <div className="heading-actions">
          <button type="button" title="New file" aria-label="New file" onClick={() => createAt('file', findNode(tree, selectedFolderId) || tree)}><FolderPlus size={15} /></button>
          <button type="button" title="Expand all folders" aria-label="Expand all folders" onClick={() => setExpanded(new Set([tree.id, ...flattenFilesAndFolders(tree).filter((node) => node.type === 'folder').map((node) => node.id)]))}><RefreshCw size={14} /></button>
          <button ref={menuButtonRef} type="button" title="Explorer actions" aria-label="Explorer actions" aria-expanded={showActions} onClick={() => setShowActions((visible) => !visible)}><MoreHorizontal size={16} /></button>
          {showActions && (
            <div className="explorer-actions">
              <button type="button" onClick={() => { setExpanded(new Set()); setShowActions(false) }}>Collapse all folders</button>
              <button type="button" onClick={() => createAt('file', tree)}>New file at project root</button>
              <button type="button" onClick={() => createAt('folder', tree)}>New folder at project root</button>
              <button type="button" onClick={() => { setShowActions(false); onResetProject() }}>Reset project</button>
            </div>
          )}
        </div>
      </div>
      <div className="explorer-section">OPEN EDITORS <span>{fileTabs.length}</span></div>
      <div className="open-files">
        {fileTabs.map(({ fileId, isDirty, node }) => (
          <div
            className={`open-file-row${activeFileId === fileId ? ' selected' : ''}`}
            key={fileId}
            onContextMenu={(event) => openContextMenu(event, node)}
          >
            <button type="button" className="open-file" onClick={() => onOpen(fileId)} title={node.path}>
              <FileIcon name={node.name} />
              <span>{node.name}</span>{isDirty && <span className="dirty-dot" title="Unsaved changes" aria-label="Unsaved changes">●</span>}
            </button>
            <button type="button" className="close-file" onClick={() => onCloseTab(fileId)} title={`Close ${node.name}`} aria-label={`Close ${node.name}`}><X size={13} /></button>
          </div>
        ))}
      </div>
      <div className="explorer-section project-label">
        <button type="button" className={`project-root-button${selectedFolderId === tree.id ? ' selected-folder' : ''}`} aria-expanded={expanded.has(tree.id)} onClick={() => { toggleFolder(tree.id); onSelectFolder(tree.id) }}>
          {expanded.has(tree.id) ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          <span>{tree.name}</span>
        </button>
        <button type="button" className="root-context-button" title="Project options" aria-label="Project options" onClick={(event) => openContextMenu(event, tree)}><MoreHorizontal size={15} /></button>
      </div>
      {expanded.has(tree.id) && <div className="tree">{tree.children.map((node) => renderNode(node))}</div>}
      {context && selectedNode && (
        <div ref={menuRef} className="file-context-menu" role="menu" style={{ top: context.y, left: context.x }} aria-label={`Actions for ${selectedNode.name}`}>
          <button type="button" role="menuitem" onClick={() => createAt('file', selectedNode)}>New File</button>
          <button type="button" role="menuitem" onClick={() => createAt('folder', selectedNode)}>New Folder</button>
          {selectedNode.id !== tree.id && <>
            <div className="context-menu-separator" />
            <button type="button" role="menuitem" onClick={() => beginRename(selectedNode)}>Rename</button>
            <button type="button" role="menuitem" className="context-delete" onClick={() => beginDelete(selectedNode)}>Delete</button>
          </>}
        </div>
      )}
      {dialog && (
        <FileOperationDialog
          mode={dialog.mode}
          node={dialog.mode === 'rename' ? findNode(tree, dialog.nodeId) : null}
          parentName={findNode(tree, dialog.parentId)?.path}
          onClose={() => setDialog(null)}
          onSubmit={submitFileDialog}
        />
      )}
    </aside>
  )
}

function flattenFilesAndFolders(node) {
  return [node, ...(node.type === 'folder' ? node.children.flatMap(flattenFilesAndFolders) : [])]
}
