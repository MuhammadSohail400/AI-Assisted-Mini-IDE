import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'pegasus-ide-ai-conversations'
let fallbackId = 0

function createId(prefix) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${fallbackId++}`}`
}

function createConversation() {
  return {
    id: createId('chat'),
    title: 'New Chat',
    messages: [],
    updatedAt: Date.now(),
  }
}

function sanitizeContext(context) {
  if (!context || typeof context !== 'object') return undefined
  const range = context.range
  const validRange = range
    && ['startLineNumber', 'startColumn', 'endLineNumber', 'endColumn'].every((key) => (
      Number.isInteger(range[key]) && range[key] > 0
    ))
    ? {
      startLineNumber: range.startLineNumber,
      startColumn: range.startColumn,
      endLineNumber: range.endLineNumber,
      endColumn: range.endColumn,
    }
    : null
  return {
    fileId: typeof context.fileId === 'string' ? context.fileId : '',
    fileName: typeof context.fileName === 'string' ? context.fileName : '',
    language: typeof context.language === 'string' ? context.language : 'plaintext',
    code: typeof context.code === 'string' ? context.code : '',
    selectedCode: typeof context.selectedCode === 'string' ? context.selectedCode : '',
    range: validRange,
    modelVersion: Number.isInteger(context.modelVersion) ? context.modelVersion : null,
  }
}

function sanitizeMessage(message) {
  if (!message || !['user', 'assistant'].includes(message.role) || typeof message.text !== 'string') return null
  const request = message.request && typeof message.request.prompt === 'string'
    ? {
      prompt: message.request.prompt,
      intent: typeof message.request.intent === 'string' ? message.request.intent : null,
      context: sanitizeContext(message.request.context),
    }
    : undefined
  const wasPending = message.pending === true
  return {
    id: typeof message.id === 'string' ? message.id : createId('message'),
    role: message.role,
    text: wasPending ? 'The previous local response was interrupted. You can regenerate it.' : message.text,
    timestamp: Number.isFinite(Number(message.timestamp)) ? Number(message.timestamp) : Date.now(),
    ...(message.context ? { context: sanitizeContext(message.context) } : {}),
    ...(request ? { request } : {}),
    ...(message.intent ? { intent: String(message.intent) } : {}),
    ...(message.error || wasPending ? { error: true } : {}),
    ...(wasPending ? { pending: false } : {}),
  }
}

function restoreState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      const conversation = createConversation()
      return { conversations: [conversation], activeId: conversation.id }
    }

    const parsed = JSON.parse(stored)
    const conversations = Array.isArray(parsed?.conversations)
      ? parsed.conversations
        .filter((conversation) => (
          typeof conversation?.id === 'string'
          && typeof conversation.title === 'string'
          && Array.isArray(conversation.messages)
        ))
        .map((conversation) => ({
          id: conversation.id,
          title: conversation.title,
          messages: conversation.messages.map(sanitizeMessage).filter(Boolean),
          updatedAt: Number.isFinite(Number(conversation.updatedAt)) ? Number(conversation.updatedAt) : Date.now(),
        }))
      : []
    const activeId = conversations.some((conversation) => conversation.id === parsed.activeId)
      ? parsed.activeId
      : conversations[0]?.id
    if (conversations.length && activeId) return { conversations, activeId }
  } catch (error) {
    console.warn('Could not restore PEGASUS assistant history; starting a new chat.', error)
  }

  const conversation = createConversation()
  return { conversations: [conversation], activeId: conversation.id }
}

function createTitle(text) {
  const normalized = text.trim().replace(/\s+/g, ' ')
  return normalized.length > 36 ? `${normalized.slice(0, 33)}...` : normalized || 'New Chat'
}

export default function useAIConversations() {
  const [state, setState] = useState(restoreState)
  const [persistenceError, setPersistenceError] = useState('')
  const activeConversation = state.conversations.find((conversation) => conversation.id === state.activeId)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      setPersistenceError('')
    } catch (error) {
      console.error('Could not save PEGASUS assistant history.', error)
      setPersistenceError('Chat history could not be saved in this browser.')
    }
  }, [state])

  const createNewConversation = useCallback(() => {
    const conversation = createConversation()
    setState((current) => ({
      conversations: [conversation, ...current.conversations],
      activeId: conversation.id,
    }))
  }, [])

  const selectConversation = useCallback((conversationId) => {
    setState((current) => current.conversations.some((item) => item.id === conversationId)
      ? { ...current, activeId: conversationId }
      : current)
  }, [])

  const addMessage = useCallback((conversationId, message) => {
    const nextMessage = {
      ...message,
      id: message.id || createId('message'),
      timestamp: message.timestamp || Date.now(),
    }
    setState((current) => ({
      ...current,
      conversations: current.conversations.map((conversation) => {
        if (conversation.id !== conversationId) return conversation
        const firstUserMessage = nextMessage.role === 'user'
          && !conversation.messages.some((item) => item.role === 'user')
        return {
          ...conversation,
          title: firstUserMessage ? createTitle(nextMessage.text) : conversation.title,
          messages: [...conversation.messages, nextMessage],
          updatedAt: Date.now(),
        }
      }),
    }))
    return nextMessage.id
  }, [])

  const updateMessage = useCallback((conversationId, messageId, updates) => {
    setState((current) => ({
      ...current,
      conversations: current.conversations.map((conversation) => conversation.id === conversationId
        ? {
          ...conversation,
          messages: conversation.messages.map((message) => message.id === messageId
            ? { ...message, ...updates, timestamp: Date.now() }
            : message),
          updatedAt: Date.now(),
        }
        : conversation),
    }))
  }, [])

  const clearConversation = useCallback((conversationId) => {
    setState((current) => ({
      ...current,
      conversations: current.conversations.map((conversation) => conversation.id === conversationId
        ? { ...conversation, title: 'New Chat', messages: [], updatedAt: Date.now() }
        : conversation),
    }))
  }, [])

  const deleteConversation = useCallback((conversationId) => {
    setState((current) => {
      const conversations = current.conversations.filter((conversation) => conversation.id !== conversationId)
      if (conversations.length) {
        return {
          conversations,
          activeId: current.activeId === conversationId ? conversations[0].id : current.activeId,
        }
      }
      const replacement = createConversation()
      return { conversations: [replacement], activeId: replacement.id }
    })
  }, [])

  return {
    conversations: state.conversations,
    activeConversation: activeConversation ?? state.conversations[0],
    activeConversationId: activeConversation?.id ?? state.conversations[0]?.id,
    persistenceError,
    createNewConversation,
    selectConversation,
    addMessage,
    updateMessage,
    clearConversation,
    deleteConversation,
  }
}
