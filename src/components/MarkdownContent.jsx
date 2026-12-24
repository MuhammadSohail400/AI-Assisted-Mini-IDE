import ChatCodeBlock from './ChatCodeBlock'

function renderInline(text, prefix) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).map((part, index) => {
    if (index % 2 === 0) return <span key={`${prefix}-${index}`}>{part}</span>
    if (part.startsWith('**')) return <strong key={`${prefix}-${index}`}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`')) return <code key={`${prefix}-${index}`} className="ai-inline-code">{part.slice(1, -1)}</code>
    return <em key={`${prefix}-${index}`}>{part.slice(1, -1)}</em>
  })
}

function renderTextBlock(text, prefix) {
  const output = []
  let listType = null
  let listItems = []

  const flushList = () => {
    if (!listItems.length) return
    const List = listType === 'ordered' ? 'ol' : 'ul'
    output.push(
      <List key={`${prefix}-list-${output.length}`}>
        {listItems.map((item, index) => <li key={`${prefix}-item-${index}`}>{renderInline(item, `${prefix}-item-${index}`)}</li>)}
      </List>,
    )
    listItems = []
    listType = null
  }

  text.split(/\r?\n/).forEach((line, index) => {
    const bullet = line.match(/^\s*[-*]\s+(.+)$/)
    const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/)
    if (bullet || ordered) {
      const nextType = bullet ? 'unordered' : 'ordered'
      if (listType && listType !== nextType) flushList()
      listType = nextType
      listItems.push((bullet || ordered)[1])
      return
    }

    flushList()
    if (!line.trim()) {
      output.push(<div className="markdown-spacer" key={`${prefix}-space-${index}`} aria-hidden="true" />)
      return
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/)
    if (heading) {
      const Heading = `h${heading[1].length}`
      output.push(<Heading key={`${prefix}-heading-${index}`}>{renderInline(heading[2], `${prefix}-heading-${index}`)}</Heading>)
      return
    }

    const quote = line.match(/^>\s?(.*)$/)
    output.push(quote
      ? <blockquote key={`${prefix}-quote-${index}`}>{renderInline(quote[1], `${prefix}-quote-${index}`)}</blockquote>
      : <p key={`${prefix}-paragraph-${index}`}>{renderInline(line, `${prefix}-paragraph-${index}`)}</p>)
  })
  flushList()
  return output
}

function splitMarkdown(text) {
  const blocks = []
  const fence = /```([\w#+.-]*)[ \t]*\r?\n([\s\S]*?)```/g
  let cursor = 0
  let match
  while ((match = fence.exec(text)) !== null) {
    if (match.index > cursor) blocks.push({ type: 'text', value: text.slice(cursor, match.index) })
    blocks.push({ type: 'code', language: match[1], value: match[2].replace(/\n$/, '') })
    cursor = fence.lastIndex
  }
  if (cursor < text.length) blocks.push({ type: 'text', value: text.slice(cursor) })
  return blocks.length ? blocks : [{ type: 'text', value: text }]
}

export default function MarkdownContent({ text, message, onInsertCode }) {
  return splitMarkdown(text).map((block, index) => (
    block.type === 'code'
      ? <ChatCodeBlock
        key={`${message.id}-code-${index}`}
        code={block.value}
        language={block.language}
        context={message.context}
        onInsertCode={onInsertCode}
      />
      : <div className="markdown-block" key={`${message.id}-text-${index}`}>
        {renderTextBlock(block.value, `${message.id}-${index}`)}
      </div>
  ))
}
