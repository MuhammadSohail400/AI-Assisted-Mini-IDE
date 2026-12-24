const languagesByExtension = {
  '.c': 'c',
  '.h': 'c',
  '.cc': 'cpp',
  '.cpp': 'cpp',
  '.cxx': 'cpp',
  '.hpp': 'cpp',
  '.py': 'python',
}

export function detectLanguage(name) {
  const extension = name.toLowerCase().match(/\.[^.]+$/)?.[0]
  return languagesByExtension[extension] || 'plaintext'
}
