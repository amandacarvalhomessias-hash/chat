const API_URL = import.meta.env.VITE_API_URL ?? 'https://ia-backend-8q1m.onrender.com/chat'
const ACCOUNT_URL = API_URL.replace(/\/chat$/, '/account')
const TOKEN_KEY = 'ia_claud_api_token'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export type ContentBlock =
  | { type: 'text'; text: string }
  | { type: 'image'; media_type: string; data: string }
  | { type: 'document'; media_type: string; data: string }

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string | ContentBlock[]
}

export interface CreditsInfo {
  remaining: number
  total: number
}

interface AskQuestionOptions {
  signal?: AbortSignal
  onCredits?: (credits: CreditsInfo) => void
}

// Consulta o saldo sem gastar créditos nem chamar a Claude — usado ao abrir
// o app, antes de qualquer mensagem ser enviada.
export async function fetchCredits(): Promise<CreditsInfo | null> {
  const token = getToken()
  if (!token) return null

  const url = `${ACCOUNT_URL}?token=${encodeURIComponent(token)}`

  try {
    const response = await fetch(url)
    const data = await response.json()

    if (!response.ok) {
      if (response.status === 401) clearToken()
      return null
    }

    return { remaining: data.credits_remaining, total: data.credits_total }
  } catch {
    return null
  }
}

export type TokenVerification =
  | { valid: true; credits: CreditsInfo }
  | { valid: false; error: string }

// Usado na tela de login pra confirmar que o token existe ANTES de deixar o
// usuário entrar no chat — sem isso, um token errado só falhava depois, já
// dentro da conversa.
export async function verifyToken(token: string): Promise<TokenVerification> {
  const url = `${ACCOUNT_URL}?token=${encodeURIComponent(token)}`

  try {
    const response = await fetch(url)
    const data = await response.json()

    if (!response.ok) {
      return {
        valid: false,
        error: response.status === 401 ? 'Token inválido.' : 'Falha ao verificar o token.',
      }
    }

    return {
      valid: true,
      credits: { remaining: data.credits_remaining, total: data.credits_total },
    }
  } catch {
    return { valid: false, error: 'Não foi possível conectar ao servidor.' }
  }
}

// O Lambda responde de uma vez só (não é streaming via SSE). O generator
// abaixo busca a resposta completa e revela ela progressivamente no
// cliente, só para preservar o efeito visual de "digitação" da UI.
export async function* askQuestion(
  messages: ChatMessage[],
  options?: AskQuestionOptions,
): AsyncGenerator<string> {
  const token = getToken()
  if (!token) {
    throw new Error('Nenhum token configurado. Insira o token recebido após a compra.')
  }

  const url = `${API_URL}?token=${encodeURIComponent(token)}`
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
    signal: options?.signal,
  })

  const data = await response.json()

  if (typeof data.credits_remaining === 'number' && typeof data.credits_total === 'number') {
    options?.onCredits?.({ remaining: data.credits_remaining, total: data.credits_total })
  }

  if (!response.ok) {
    if (response.status === 401) {
      clearToken()
      throw new Error('Token inválido ou expirado. Insira um token válido para continuar.')
    }
    if (response.status === 402) {
      throw new Error('Seus créditos acabaram. Adquira mais créditos para continuar.')
    }
    throw new Error(data.detail ?? 'Falha ao chamar a API.')
  }

  if (data.refused) {
    yield 'Não posso ajudar com esse pedido específico.'
    return
  }

  const chunks: string[] = data.text.split(/(\s+)/)
  for (const chunk of chunks) {
    if (options?.signal?.aborted) return
    await sleep(15 + Math.random() * 25)
    yield chunk
  }
}
