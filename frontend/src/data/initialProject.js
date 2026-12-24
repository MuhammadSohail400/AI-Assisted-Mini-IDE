import { codeSamples } from './mockData'

const file = (id, name, parentPath, content = '') => ({
  id,
  type: 'file',
  name,
  path: `${parentPath}/${name}`,
  content,
})

const folder = (id, name, parentPath, children = []) => {
  const path = `${parentPath}/${name}`
  return {
    id,
    type: 'folder',
    name,
    path,
    children: children.map((child) => ({ ...child, path: `${path}/${child.name}` })),
  }
}

export const createInitialProject = () => {
  const rootName = 'PEGASUS PROJECT'
  return {
    id: 'project-root',
    type: 'folder',
    name: rootName,
    path: rootName,
    children: [
      folder('folder-source', 'source', rootName, [
        file('file-main-c', 'main.c', `${rootName}/source`, codeSamples['main.c']),
        file('file-utils-c', 'utils.c', `${rootName}/source`, codeSamples['utils.c']),
        file('file-program-cpp', 'program.cpp', `${rootName}/source`, '#include <iostream>\n\nint main() {\n    std::cout << "PEGASUS" << std::endl;\n    return 0;\n}\n'),
      ]),
      folder('folder-include', 'include', rootName, [
        file('file-utils-h', 'utils.h', `${rootName}/include`, codeSamples['utils.h']),
      ]),
      folder('folder-assets', 'assets', rootName, [
        file('file-logo-png', 'logo.png', `${rootName}/assets`, '// Binary asset preview is not editable source code.'),
      ]),
      file('file-readme-md', 'README.md', rootName, '# PEGASUS PROJECT\n\nPhase 3 virtual project. Changes are saved in this browser.'),
    ],
  }
}
