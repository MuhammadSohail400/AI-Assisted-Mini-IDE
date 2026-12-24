let fallbackMessageId = 0

export function createTerminalEntry(type, text) {
  return {
    id: globalThis.crypto?.randomUUID?.() ?? `terminal-${Date.now()}-${fallbackMessageId++}`,
    type,
    text,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  }
}

export function formatTerminalEntries(entries) {
  return entries.map(({ time, text }) => `[${time}] ${text}`).join('\n')
}
