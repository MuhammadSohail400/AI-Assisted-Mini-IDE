import { useEffect } from 'react'

export default function useKeyboardShortcuts({
  editorRef,
  onSave,
  onNewFile,
  onNewFolder,
  onCloseTab,
  onQuickOpen,
  onRun,
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return
      const key = event.key.toLowerCase()
      const editor = editorRef.current
      const target = event.target
      const isExternalTextField = target instanceof Element
        && target.closest('input, textarea, select, [contenteditable="true"]')
        && !target.closest('.monaco-editor')
      const runEditorAction = (actionId) => {
        event.preventDefault()
        editor?.focus()
        const action = editor?.getAction(actionId)
        if (action) action.run()
      }

      if (key === 's' && !event.shiftKey) {
        event.preventDefault()
        onSave()
      } else if (key === 'n') {
        event.preventDefault()
        if (event.shiftKey) onNewFolder()
        else onNewFile()
      } else if (key === 'w' && !event.shiftKey) {
        event.preventDefault()
        onCloseTab()
      } else if (key === 'p' && !event.shiftKey) {
        event.preventDefault()
        onQuickOpen()
      } else if (key === 'o' && !event.shiftKey) {
        event.preventDefault()
        onQuickOpen()
      } else if (key === 'enter' && !event.shiftKey && !isExternalTextField) {
        event.preventDefault()
        event.stopPropagation()
        onRun()
      } else if (key === 'f' && !event.shiftKey) {
        runEditorAction('actions.find')
      } else if (key === 'h' && !event.shiftKey) {
        runEditorAction('editor.action.startFindReplaceAction')
      } else if (key === 'z') {
        if (!event.shiftKey && event.target?.closest?.('.monaco-editor')) return
        event.preventDefault()
        editor?.trigger('keyboard', event.shiftKey ? 'redo' : 'undo', null)
      }
    }

    document.addEventListener('keydown', handleKeyDown, true)
    return () => document.removeEventListener('keydown', handleKeyDown, true)
  }, [editorRef, onCloseTab, onNewFile, onNewFolder, onQuickOpen, onRun, onSave])
}
