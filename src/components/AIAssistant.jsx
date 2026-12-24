import { useCallback, useEffect, useRef, useState } from 'react'
import { Bot, History, Plus, Send, Sparkles, Trash2, X } from 'lucide-react'
import useAIConversations from '../hooks/useAIConversations'
import { generateMockAIResponse } from '../utils/mockAIResponses'
import ChatHistory from './ChatHistory'
import ChatMessage from './ChatMessage'

const suggestedPrompts = [
  { label: 'Explain my code', intent: 'explain' },
  { label: 'Find errors in my code', intent: 'errors' },
  { label: 'Optimize this code', intent: 'optimize' },
  { label: 'Explain MOV instruction', intent: 'learn' },
  { label: 'Teach me 8086 Assembly', intent: 'learn' },
]

const actionPrompts = {
  explain: 'Explain my code',
  errors: 'Find errors in my code',
  optimize: 'Optimize this code',
}

function ConfirmDialog({ confirmation, onCancel, onConfirm }) {
  if (!confirmation) return null
  const deleting = confirmation.type === 'delete'
  const title = deleting ? 'Delete conversation?' : 'Clear this chat?'
  const description = deleting
    ? `“${confirmation.conversation.title}” and its messages will be removed from this browser.`
    : 'All messages in the current conversation will be removed. This cannot be undone.'
  return (
    <div className="chat-confirm-backdrop">
      <section className="chat-confirm" role="alertdialog" aria-modal="true" aria-labelledby="chat-confirm-title" aria-describedby="chat-confirm-description">
        <h3 id="chat-confirm-title">{title}</h3>
        <p id="chat-confirm-description">{description}</p>
        <div>
          <button type="button" className="chat-confirm-cancel" onClick={onCancel} autoFocus>Cancel</button>
          <button type="button" className="chat-confirm-delete" onClick={onConfirm}>{deleting ? 'Delete' : 'Clear chat'}</button>
        </div>
      </section>
    </div>
  )
}

export default function AIAssistant({
  visible,
  onClose,
  style,
  getEditorContext,
  onInsertCode,
  onNotice,
}) {
  const history = useAIConversations()
  const [draft, setDraft] = useState('')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [busyMessageId, setBusyMessageId] = useState(null)
  const [actionError, setActionError] = useState('')
  const chatEndRef = useRef(null)
  const inputRef = useRef(null)
  const responseTimerRef = useRef(null)
  const currentConversation = history.activeConversation
  const messages = currentConversation?.messages ?? []
  const busy = busyMessageId !== null

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy])

  useEffect(() => () => window.clearTimeout(responseTimerRef.current), [])

  const requestClear = useCallback(() => {
    if (messages.length) setConfirmation({ type: 'clear' })
    else history.clearConversation(history.activeConversationId)
  }, [history.activeConversationId, history.clearConversation, messages.length])

  useEffect(() => {
    const handleClearChat = () => requestClear()
    window.addEventListener('pegasus:clear-chat', handleClearChat)
    return () => window.removeEventListener('pegasus:clear-chat', handleClearChat)
  }, [requestClear])

  useEffect(() => {
    if (!confirmation && !historyOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return
      if (confirmation) setConfirmation(null)
      else setHistoryOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [confirmation, historyOpen])

  const respondToRequest = useCallback((conversationId, messageId, request) => {
    setBusyMessageId(messageId)
    setActionError('')
    history.updateMessage(conversationId, messageId, { text: '', error: false, pending: true })
    responseTimerRef.current = window.setTimeout(() => {
      try {
        const result = generateMockAIResponse(request)
        history.updateMessage(conversationId, messageId, {
          text: result.text,
          intent: result.intent,
          error: false,
          pending: false,
        })
      } catch (error) {
        console.error('PEGASUS local assistant response failed.', error)
        const message = 'The local mock assistant could not prepare a response. Please try again.'
        history.updateMessage(conversationId, messageId, { text: message, error: true, pending: false })
        setActionError(message)
      } finally {
        setBusyMessageId(null)
      }
    }, 420)
  }, [history.updateMessage])

  const submitPrompt = useCallback((rawPrompt, intent = null) => {
    const prompt = rawPrompt.trim()
    const conversationId = history.activeConversationId
    if (!prompt || !conversationId || busy) return

    let context = null
    try {
      context = getEditorContext?.() ?? null
    } catch (error) {
      console.error('Could not read the active Monaco editor context.', error)
      setActionError('The current editor context could not be read.')
      onNotice?.('Could not read the current editor context')
    }

    const request = { prompt, intent, context }
    const messageContext = context?.fileName
      ? {
        fileName: context.fileName,
        fileId: context.fileId,
        selectedCode: context.selectedCode,
        code: context.selectedCode || '',
      }
      : undefined
    history.addMessage(conversationId, { role: 'user', text: prompt, context: messageContext })
    const responseId = history.addMessage(conversationId, {
      role: 'assistant',
      text: '',
      pending: true,
      context,
      request,
    })
    setDraft('')
    respondToRequest(conversationId, responseId, request)
  }, [busy, getEditorContext, history.activeConversationId, history.addMessage, onNotice, respondToRequest])

  const sendDraft = (event) => {
    event.preventDefault()
    submitPrompt(draft)
  }

  const handleInputKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submitPrompt(draft)
    }
  }

  const regenerate = (message) => {
    if (!message.request || busy || !currentConversation) return
    respondToRequest(currentConversation.id, message.id, message.request)
  }

  const confirmAction = () => {
    if (confirmation?.type === 'clear') {
      history.clearConversation(history.activeConversationId)
      setActionError('')
    } else if (confirmation?.type === 'delete') {
      history.deleteConversation(confirmation.conversation.id)
      setHistoryOpen(true)
    }
    setConfirmation(null)
  }

  const selectConversation = (conversationId) => {
    history.selectConversation(conversationId)
    setHistoryOpen(false)
    setActionError('')
  }

  const startNewConversation = () => {
    history.createNewConversation()
    setDraft('')
    setHistoryOpen(false)
    setActionError('')
    window.setTimeout(() => inputRef.current?.focus(), 0)
  }

  return (
    <aside className={`ai-panel panel${visible ? '' : ' ai-panel-hidden'}`} aria-label="AI assistant" style={style} aria-hidden={!visible}>
      <div className="panel-heading">
        <span><Sparkles size={15} aria-hidden="true" /> AI ASSISTANT <span className="local-badge">LOCAL MOCK</span></span>
        <div className="heading-actions">
          <button type="button" onClick={startNewConversation} title="New chat" aria-label="New chat"><Plus size={15} /></button>
          <button type="button" onClick={() => setHistoryOpen((open) => !open)} title="Conversation history" aria-label="Conversation history" aria-expanded={historyOpen}><History size={14} /></button>
          <button type="button" onClick={requestClear} title="Clear current chat" aria-label="Clear current chat"><Trash2 size={13} /></button>
          <button type="button" onClick={onClose} title="Close assistant" aria-label="Close AI assistant"><X size={16} /></button>
        </div>
      </div>

      {history.persistenceError && <div className="chat-storage-warning" role="status">{history.persistenceError}</div>}
      {historyOpen && currentConversation && (
        <ChatHistory
          conversations={history.conversations}
          activeId={currentConversation.id}
          onSelect={selectConversation}
          onDelete={(conversation) => setConfirmation({ type: 'delete', conversation })}
        />
      )}

      <div className="chat-scroll" aria-live="polite" aria-busy={busy}>
        {messages.length === 0 ? (
          <div className="chat-welcome">
            <div className="chat-welcome-icon"><Bot size={20} /></div>
            <h2>Hello! I’m PEGASUS AI Assistant.</h2>
            <p>I can help you understand, debug, optimize, and learn 8086 Assembly programming.</p>
            <span className="chat-mock-note">Responses are local mock examples, not compiler or AI-service results.</span>
            <div className="chat-suggestions">
              {suggestedPrompts.map(({ label, intent }) => (
                <button type="button" key={label} onClick={() => submitPrompt(label, intent)} disabled={busy}>{label}</button>
              ))}
            </div>
          </div>
        ) : messages.map((message) => (
          message.pending
            ? <div className="chat-thinking" key={message.id} role="status" aria-label="Assistant is thinking">
              <span className="chat-thinking-icon"><Bot size={14} /></span>
              <span className="thinking-dots"><i /><i /><i /></span>
              <span>PEGASUS is thinking…</span>
            </div>
            : <ChatMessage
              key={message.id}
              message={message}
              onRegenerate={regenerate}
              onInsertCode={onInsertCode}
            />
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="chat-actions">
        {Object.entries(actionPrompts).map(([intent, label]) => (
          <button type="button" key={intent} onClick={() => submitPrompt(label, intent)} disabled={busy} title={`${label} in the active editor`}>
            {label === 'Find errors in my code' ? 'Find errors' : label === 'Optimize this code' ? 'Optimize' : 'Explain'}
          </button>
        ))}
      </div>
      {actionError && <div className="chat-action-error" role="alert">{actionError}</div>}

      <form className="chat-input" onSubmit={sendDraft}>
        <textarea
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="Ask about your code or 8086 Assembly…"
          aria-label="Message PEGASUS AI Assistant"
          rows={2}
          disabled={busy}
        />
        <button type="submit" aria-label="Send message" title="Send message" disabled={!draft.trim() || busy}><Send size={16} /></button>
      </form>
      <div className="chat-input-hint">Enter to send · Shift+Enter for a new line</div>

      <ConfirmDialog confirmation={confirmation} onCancel={() => setConfirmation(null)} onConfirm={confirmAction} />
    </aside>
  )
}
