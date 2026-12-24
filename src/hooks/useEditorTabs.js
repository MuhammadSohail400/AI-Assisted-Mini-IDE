import { useCallback, useState } from 'react'

export default function useEditorTabs(initialFileId) {
  const [tabs, setTabs] = useState(initialFileId ? [{ fileId: initialFileId, isDirty: false }] : [])
  const [activeFileId, setActiveFileId] = useState(initialFileId)

  const open = useCallback((fileId) => {
    setTabs((current) => current.some((tab) => tab.fileId === fileId)
      ? current
      : [...current, { fileId, isDirty: false }])
    setActiveFileId(fileId)
  }, [])

  const setDirty = useCallback((fileId, isDirty) => {
    setTabs((current) => current.map((tab) => tab.fileId === fileId ? { ...tab, isDirty } : tab))
  }, [])

  const close = useCallback((fileId) => {
    let remaining = tabs.filter((tab) => tab.fileId !== fileId)
    setTabs(remaining)
    if (activeFileId === fileId) {
      const closedIndex = tabs.findIndex((tab) => tab.fileId === fileId)
      setActiveFileId(remaining.length ? remaining[Math.min(closedIndex, remaining.length - 1)].fileId : null)
    }
  }, [activeFileId, tabs])

  const removeFiles = useCallback((fileIds) => {
    const removed = new Set(fileIds)
    const remaining = tabs.filter((tab) => !removed.has(tab.fileId))
    setTabs(remaining)
    if (removed.has(activeFileId)) setActiveFileId(remaining[remaining.length - 1]?.fileId ?? null)
  }, [activeFileId, tabs])

  const activate = useCallback((fileId) => {
    if (tabs.some((tab) => tab.fileId === fileId)) setActiveFileId(fileId)
  }, [tabs])

  return { tabs, activeFileId, open, activate, close, removeFiles, setDirty }
}
