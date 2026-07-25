import type { Conversation } from '../types'

const STORAGE_PREFIX = 'ia_claud_conversations_'

function storageKey(token: string): string {
  return `${STORAGE_PREFIX}${token}`
}

export function loadConversations(token: string): Conversation[] | null {
  try {
    const raw = localStorage.getItem(storageKey(token))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null
  } catch {
    return null
  }
}

export function saveConversations(token: string, conversations: Conversation[]): void {
  try {
    localStorage.setItem(storageKey(token), JSON.stringify(conversations))
  } catch {
    // Provavelmente estourou a cota do localStorage (anexos grandes acumulados) —
    // a conversa continua funcionando normalmente, só não persiste dessa vez.
  }
}
