import { useEffect, useRef, useState } from 'react'
import { Bot, Check, Copy, RefreshCw, UserRound } from 'lucide-react'
import MarkdownContent from './MarkdownContent'

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function ContextPreview({ context }) {
  if (!context?.fileName) return null
  const preview = (context.selectedCode || context.code || '')
    .split(/\r?\n/)
    .slice(0, 4)
    .join('\n')
  return (
    <details className="chat-context">
      <summary>
        Context: {context.fileName} · {context.selectedCode ? 'selected code' : 'current file'}
      </summary>
      {preview && <pre>{preview}{(context.selectedCode || context.code || '').split(/\r?\n/).length > 4 ? '\n…' : ''}</pre>}
    </details>
  )
}

export default function ChatMessage({ message, onRegenerate, onInsertCode }) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState('')
  const copyTimerRef = useRef(null)
  const isAssistant = message.role === 'assistant'

  useEffect(() => () => window.clearTimeout(copyTimerRef.current), [])

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.text || '')
      setCopied(true)
      setCopyError('')
      window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1400)
    } catch (error) {
      console.error('Could not copy the assistant chat message.', error)
      setCopyError('Clipboard access failed.')
    }
  }

  return (
    <article className={`chat-row ${message.role}${message.error ? ' chat-error' : ''}`}>
      <div className="chat-avatar" aria-hidden="true">
        {isAssistant ? <Bot size={15} /> : <UserRound size={14} />}
      </div>
      <div className="chat-content">
        {message.context && <ContextPreview context={message.context} />}
        <div className="chat-bubble">
          <MarkdownContent text={message.text || ''} message={message} onInsertCode={onInsertCode} />
          {isAssistant && <span className="mock-response-label">LOCAL MOCK RESPONSE</span>}
        </div>
        <div className="chat-message-footer">
          <time dateTime={new Date(message.timestamp).toISOString()}>{formatTime(message.timestamp)}</time>
          {isAssistant && (
            <>
              <button type="button" onClick={copyMessage} title="Copy message" aria-label="Copy message">
                {copied ? <Check size={11} /> : <Copy size={11} />}
              </button>
              {message.request && (
                <button type="button" onClick={() => onRegenerate(message)} title="Regenerate response" aria-label="Regenerate response">
                  <RefreshCw size={11} />
                </button>
              )}
              {copyError && <span className="ai-copy-error" role="status">{copyError}</span>}
            </>
          )}
        </div>
      </div>
    </article>
  )
}
