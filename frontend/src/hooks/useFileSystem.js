import { useCallback, useEffect, useState } from 'react'
import { createInitialProject } from '../data/initialProject'
import {
  createNode,
  deleteNode,
  findNode,
  PROJECT_STORAGE_KEY,
  renameNode,
  updateFileContent,
  validateProject,
} from '../utils/fileHelpers'

function restoreProject() {
  try {
    const stored = localStorage.getItem(PROJECT_STORAGE_KEY)
    if (!stored) return createInitialProject()
    const parsed = JSON.parse(stored)
    return validateProject(parsed) ? parsed : createInitialProject()
  } catch (error) {
    console.warn('Could not restore the saved PEGASUS project; using the starter project.', error)
    return createInitialProject()
  }
}

export default function useFileSystem() {
  const [tree, setTree] = useState(restoreProject)
  const [persistenceError, setPersistenceError] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(tree))
      setPersistenceError('')
    } catch (error) {
      console.error('Could not save the PEGASUS project to browser storage.', error)
      setPersistenceError('Browser storage is unavailable or full. Your latest changes may not persist.')
    }
  }, [tree])

  const create = useCallback((parentId, type, name, content) => {
    const result = createNode(tree, parentId, type, name, content)
    setTree(result.tree)
    return result.node
  }, [tree])

  const rename = useCallback((nodeId, name) => {
    const result = renameNode(tree, nodeId, name)
    setTree(result.tree)
    return result.node
  }, [tree])

  const remove = useCallback((nodeId) => setTree((current) => deleteNode(current, nodeId)), [])

  const updateContent = useCallback((fileId, content) => {
    setTree((current) => updateFileContent(current, fileId, content))
  }, [])

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(PROJECT_STORAGE_KEY)
      setPersistenceError('')
      setTree(createInitialProject())
    } catch (error) {
      console.error('Could not reset the saved PEGASUS project.', error)
      setPersistenceError('Could not reset browser storage.')
    }
  }, [])

  return {
    tree,
    files: tree.children,
    getNode: useCallback((id) => findNode(tree, id), [tree]),
    create,
    rename,
    remove,
    updateContent,
    reset,
    persistenceError,
  }
}
