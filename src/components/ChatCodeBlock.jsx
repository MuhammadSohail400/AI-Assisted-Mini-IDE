import { useEffect, useRef, useState } from 'react'
import { Check, Copy, CornerDownLeft, Replace } from 'lucide-react'

const codeTokenPattern = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|(?:^|\n)[ \t]*;[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:MOV|ADD|SUB|MUL|DIV|IDIV|CMP|JMP|JE|JNE|JG|JL|JGE|JLE|LOOP|PUSH|POP|INT|PROC|END|RET|CALL|MODEL|STACK|DATA|CODE)\b|\b(?:const|int|char|float|double|void|return|if|else|for|while|break|continue|unsigned|static|struct|def|class|import|from|True|False|None)\b|\b\d+(?:[A-F]?H)?\b)/gim

function getTokenClass(token) {
  if (token.startsWith('//') || token.startsWith('/*') || /^\s*;/.test(token)) return 'ai-code-comment'
  if (token.startsWith('"') || token.startsWith("'")) return 'ai-code-string'
  if (/^(?:MOV|ADD|SUB|MUL|DIV|IDIV|CMP|JMP|JE|JNE|JG|JL|JGE|JLE|LOOP|PUSH|POP|INT|PROC|END|RET|CALL|MODEL|STACK|DATA|CODE)$/i.test(token)) {
    return 'ai-code-instruction'
  }
  if (/^\d/.test(token)) return 'ai-code-number'
  return 'ai-code-keyword'
}

function HighlightedCode({ code }) {
  return code.split(codeTokenPattern).map((part, index) => (
    index % 2 === 1
      ? <span className={getTokenClass(part)} key={`${index}-${part}`}>{part}</span>
      : <span key={`${index}-${part}`}>{part}</span>
  ))
}

export default function ChatCodeBlock({ code, language, context, onInsertCode }) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')
  const copyTimerRef = useRef(null)

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), [])

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setCopyError('')
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1400)
    } catch (error) {
      console.error('Could not copy the assistant code sample.', error)
      setCopied(false)
      setCopyError('Clipboard access failed.')
    }
  }

  return (
    <div className="ai-code-block">
      <div className="ai-code-toolbar">
        <span>{language || 'code'}</span>
        {copyError && <span className="ai-copy-error" role="status">{copyError}</span>}
        <div>
          <button type="button" onClick={copyCode} title="Copy code" aria-label="Copy code">
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button type="button" onClick={() => onInsertCode(code, context, false)} title="Insert at the editor cursor without replacing selected text" aria-label="Insert code at cursor">
            <CornerDownLeft size={12} /> Insert
          </button>
          {context?.selectedCode && (
            <button type="button" onClick={() => onInsertCode(code, context, true)} title="Replace the selected code captured for this request" aria-label="Replace selected code">
              <Replace size={12} /> Replace
            </button>
          )}
        </div>
      </div>
      <pre><code><HighlightedCode code={code} /></code></pre>
    </div>
  )
}
