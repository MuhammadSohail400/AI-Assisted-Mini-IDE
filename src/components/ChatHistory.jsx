import { Clock3, MessageSquare, Trash2 } from 'lucide-react'

function formatDate(timestamp) {
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return 'Earlier'
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

export default function ChatHistory({ conversations, activeId, onSelect, onDelete }) {
  return (
    <section className="chat-history" aria-label="Previous conversations">
      <div className="chat-history-heading">
        <span>RECENT CHATS</span>
        <span>{conversations.length}</span>
      </div>
      <div className="chat-history-list">
        {conversations.map((conversation) => (
          <div className={`chat-history-item${conversation.id === activeId ? ' active' : ''}`} key={conversation.id}>
            <button type="button" className="chat-history-select" onClick={() => onSelect(conversation.id)} title={conversation.title}>
              <MessageSquare size={13} aria-hidden="true" />
              <span>{conversation.title}</span>
              <small><Clock3 size={10} aria-hidden="true" />{formatDate(conversation.updatedAt)}</small>
            </button>
            <button
              type="button"
              className="chat-history-delete"
              onClick={() => onDelete(conversation)}
              title={`Delete ${conversation.title}`}
              aria-label={`Delete conversation ${conversation.title}`}
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
