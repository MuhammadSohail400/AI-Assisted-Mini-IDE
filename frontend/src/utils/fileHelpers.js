export const PROJECT_STORAGE_KEY = 'pegasus-ide-phase-3-project'
export const PREFERENCES_STORAGE_KEY = 'pegasus-ide-phase-3-editor-preferences'

export function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `node-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function isValidName(name) {
  const value = name.trim()
  return Boolean(value && value !== '.' && value !== '..' && !/[\\/:*?"<>|]/.test(value))
}

export function findNode(root, id) {
  if (root.id === id) return root
  if (root.type !== 'folder') return null
  for (const child of root.children) {
    const match = findNode(child, id)
    if (match) return match
  }
  return null
}

export function findParent(root, nodeId) {
  if (root.type !== 'folder') return null
  for (const child of root.children) {
    if (child.id === nodeId) return root
    const parent = findParent(child, nodeId)
    if (parent) return parent
  }
  return null
}

export function flattenNodes(root) {
  return [root, ...(root.type === 'folder' ? root.children.flatMap(flattenNodes) : [])]
}

export function flattenFiles(root) {
  return flattenNodes(root).filter((node) => node.type === 'file')
}

export function validateProject(root) {
  if (!root || root.type !== 'folder' || !Array.isArray(root.children)) return false
  const ids = new Set()
  const walk = (node, parentPath) => {
    if (!node || !['file', 'folder'].includes(node.type) || typeof node.id !== 'string' || !node.id || ids.has(node.id)) return false
    if (typeof node.name !== 'string' || !node.name.trim() || typeof node.path !== 'string') return false
    ids.add(node.id)
    if (node.type === 'file') return typeof node.content === 'string'
    if (!Array.isArray(node.children)) return false
    const siblingNames = new Set()
    for (const child of node.children) {
      const normalizedName = child?.name?.toLocaleLowerCase()
      if (!normalizedName || siblingNames.has(normalizedName)) return false
      siblingNames.add(normalizedName)
      if (!walk(child, `${parentPath}/${node.name}`)) return false
    }
    return true
  }
  return walk(root, '')
}

function assertValidName(name) {
  if (!isValidName(name)) throw new Error('Enter a valid name without path separators or reserved characters.')
  return name.trim()
}

function assertUniqueName(parent, name, excludeId) {
  const duplicate = parent.children.some(
    (child) => child.id !== excludeId && child.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
  )
  if (duplicate) throw new Error(`"${name}" already exists in this folder.`)
}

export function createNode(root, parentId, type, requestedName, content = '') {
  const parent = findNode(root, parentId)
  if (!parent || parent.type !== 'folder') throw new Error('Choose an existing folder for the new item.')
  if (type !== 'file' && type !== 'folder') throw new Error('Choose a file or folder.')
  const name = assertValidName(requestedName)
  assertUniqueName(parent, name)
  const path = `${parent.path}/${name}`
  const node = type === 'folder'
    ? { id: createId(), type, name, path, children: [] }
    : { id: createId(), type, name, path, content }
  return {
    tree: updateFolder(root, parentId, (folder) => ({ ...folder, children: [...folder.children, node] })),
    node,
  }
}

export function renameNode(root, nodeId, requestedName) {
  if (nodeId === root.id) throw new Error('The project root cannot be renamed.')
  const node = findNode(root, nodeId)
  const parent = findParent(root, nodeId)
  if (!node || !parent) throw new Error('The selected item no longer exists.')
  const name = assertValidName(requestedName)
  assertUniqueName(parent, name, nodeId)
  const updatedTree = recalculatePaths(updateNode(root, nodeId, (current) => ({ ...current, name })))
  return { tree: updatedTree, node: findNode(updatedTree, nodeId) }
}

export function deleteNode(root, nodeId) {
  if (nodeId === root.id) throw new Error('The project root cannot be deleted.')
  if (!findNode(root, nodeId)) throw new Error('The selected item no longer exists.')
  const remove = (folder) => ({
    ...folder,
    children: folder.children
      .filter((child) => child.id !== nodeId)
      .map((child) => child.type === 'folder' ? remove(child) : child),
  })
  return remove(root)
}

export function updateFileContent(root, fileId, content) {
  const file = findNode(root, fileId)
  if (!file || file.type !== 'file') throw new Error('The selected file no longer exists.')
  return updateNode(root, fileId, (node) => ({ ...node, content }))
}

export function getDefaultFileContent(name) {
  const lowerName = name.toLowerCase()
  if (lowerName.endsWith('.c')) return '#include <stdio.h>\n\nint main(void) {\n    return 0;\n}\n'
  if (lowerName.endsWith('.cpp') || lowerName.endsWith('.cc') || lowerName.endsWith('.cxx')) {
    return '#include <iostream>\n\nint main() {\n    return 0;\n}\n'
  }
  if (lowerName.endsWith('.py')) return 'def main():\n    pass\n\n\nif __name__ == "__main__":\n    main()\n'
  if (lowerName.endsWith('.h') || lowerName.endsWith('.hpp')) return '#ifndef NEW_HEADER_H\n#define NEW_HEADER_H\n\n#endif\n'
  if (lowerName.endsWith('.md')) return `# ${name.replace(/\.md$/i, '')}\n`
  return ''
}

function updateNode(root, nodeId, update) {
  if (root.id === nodeId) return update(root)
  if (root.type !== 'folder') return root
  return {
    ...root,
    children: root.children.map((child) => child.type === 'folder'
      ? updateNode(child, nodeId, update)
      : child.id === nodeId ? update(child) : child),
  }
}

function updateFolder(root, folderId, update) {
  if (root.id === folderId) return update(root)
  if (root.type !== 'folder') return root
  return {
    ...root,
    children: root.children.map((child) => child.type === 'folder' ? updateFolder(child, folderId, update) : child),
  }
}

function recalculatePaths(node, parentPath = '') {
  const path = parentPath ? `${parentPath}/${node.name}` : node.name
  return node.type === 'folder'
    ? { ...node, path, children: node.children.map((child) => recalculatePaths(child, path)) }
    : { ...node, path }
}
