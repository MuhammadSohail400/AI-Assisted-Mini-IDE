import { useState } from 'react'
import { Copy, Download } from 'lucide-react'
import { sampleAssembly } from '../data/mockData'

export default function AssemblyPanel() {
  const [notice, setNotice] = useState('')
  const lines = sampleAssembly.split('\n')
  const renderLine = (line) => {
    const match = line.match(/^(\s*)([A-Z.]+)(.*)$/)
    if (!match) return line || ' '
    return (
      <>
        <span>{match[1]}</span>
        <span className="assembly-opcode">{match[2]}</span>
        <span className="assembly-operands">{match[3]}</span>
      </>
    )
  }

  const copyAssembly = async () => {
    try {
      await navigator.clipboard.writeText(sampleAssembly)
      setNotice('Assembly preview copied')
    } catch (error) {
      console.error('Could not copy the simulated assembly preview.', error)
      setNotice('Clipboard access failed. Allow clipboard access and try again.')
    }
  }

  const downloadAssembly = () => {
    try {
      const blob = new Blob([sampleAssembly], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'pegasus-simulated-preview.asm'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
      setNotice('Assembly preview downloaded')
    } catch (error) {
      console.error('Could not download the simulated assembly preview.', error)
      setNotice('Could not create the assembly preview download.')
    }
  }

  return (
    <div className="assembly-panel">
      <div className="assembly-toolbar">
        <span className="local-badge">SIMULATED ASSEMBLY PREVIEW</span>
        <span className="panel-spacer" />
        {notice && <span className="assembly-notice" role="status">{notice}</span>}
        <button type="button" className="assembly-action" onClick={copyAssembly} title="Copy assembly preview" aria-label="Copy assembly preview"><Copy size={13} /></button>
        <button type="button" className="assembly-action" onClick={downloadAssembly} title="Download .asm preview" aria-label="Download .asm preview"><Download size={13} /></button>
      </div>
      <div className="assembly-scroll">
        <ol className="assembly-lines" aria-label="Simulated 8086 assembly instructions">
          {lines.map((line, index) => (
            <li key={`${index}-${line}`} className={line.trimStart().startsWith(';') ? 'assembly-comment' : 'assembly-instruction'}>
              <code>{renderLine(line)}</code>
            </li>
          ))}
        </ol>
      </div>
      <p className="assembly-disclaimer">Illustrative instructions only; not generated from the active source file.</p>
    </div>
  )
}
