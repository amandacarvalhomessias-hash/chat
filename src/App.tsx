import { Sparkles } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import ChatInput from './components/ChatInput'
import MessageBubble from './components/MessageBubble'
import Sidebar from './components/Sidebar'
import TokenGate from './components/TokenGate'
import { askQuestion, clearToken, fetchCredits, getToken } from './lib/api'
import type { ChatMessage, ContentBlock, CreditsInfo } from './lib/api'
import { loadConversations, saveConversations } from './lib/storage'
import type { Attachment, Conversation, Message } from './types'

function createId() {
  return Math.random().toString(36).slice(2, 10)
}

function createConversation(): Conversation {
  return { id: createId(), title: 'Nova conversa', messages: [] }
}

function toApiContent(message: Pick<Message, 'content' | 'attachments'>): ChatMessage['content'] {
  const attachments = message.attachments ?? []
  if (attachments.length === 0) return message.content

  const blocks: ContentBlock[] = attachments.map((attachment) =>
    attachment.kind === 'image'
      ? { type: 'image', media_type: attachment.mediaType, data: attachment.data }
      : { type: 'document', media_type: attachment.mediaType, data: attachment.data },
  )
  if (message.content.trim()) blocks.push({ type: 'text', text: message.content })
  return blocks
}

export default function App() {
  const [hasToken, setHasToken] = useState(() => getToken() !== null)
  const [credits, setCredits] = useState<CreditsInfo | null>(null)
  const [conversations, setConversations] = useState<Conversation[]>(() => [
    createConversation(),
  ])
  const [activeId, setActiveId] = useState(conversations[0].id)
  const [isStreaming, setIsStreaming] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? conversations[0]

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight })
  }, [activeConversation?.messages.length, activeConversation?.messages.at(-1)?.content])

  useEffect(() => {
    if (!hasToken) return
    setCredits(null)
    fetchCredits().then((info) => {
      if (info) setCredits(info)
    })

    const token = getToken()
    if (!token) return
    // Sempre decide a partir do que está salvo pra ESSE token — nunca deixa
    // a conversa do token anterior sobrar na memória (o componente não
    // desmonta ao trocar de token, só troca de tela).
    const saved = loadConversations(token)
    const next = saved ?? [createConversation()]
    setConversations(next)
    setActiveId(next[0].id)
  }, [hasToken])

  useEffect(() => {
    const token = getToken()
    if (!token) return
    const timer = setTimeout(() => saveConversations(token, conversations), 400)
    return () => clearTimeout(timer)
  }, [conversations])

  const updateConversation = (id: string, updater: (c: Conversation) => Conversation) => {
    setConversations((prev) => prev.map((c) => (c.id === id ? updater(c) : c)))
  }

  const handleNewConversation = () => {
    const conversation = createConversation()
    setConversations((prev) => [conversation, ...prev])
    setActiveId(conversation.id)
  }

  const handleLogout = () => {
    // Grava na hora (sem esperar o debounce) — senão o timer pendente pode
    // disparar depois do clearToken() e perder a última mudança.
    const token = getToken()
    if (token) saveConversations(token, conversations)
    clearToken()
    setHasToken(false)
    setCredits(null)
  }

  const handleSend = async (text: string, attachments: Attachment[]) => {
    const conversationId = activeConversation.id
    const userMessage: Message = { id: createId(), role: 'user', content: text, attachments }
    const assistantMessage: Message = { id: createId(), role: 'assistant', content: '' }

    const history: ChatMessage[] = [
      ...activeConversation.messages.map((m) => ({ role: m.role, content: toApiContent(m) })),
      { role: 'user' as const, content: toApiContent(userMessage) },
    ]

    updateConversation(conversationId, (c) => ({
      ...c,
      title: c.messages.length === 0 ? (text || attachments[0]?.name || 'Anexo').slice(0, 40) : c.title,
      messages: [...c.messages, userMessage, assistantMessage],
    }))

    setIsStreaming(true)
    try {
      for await (const chunk of askQuestion(history, { onCredits: setCredits })) {
        updateConversation(conversationId, (c) => ({
          ...c,
          messages: c.messages.map((m) =>
            m.id === assistantMessage.id ? { ...m, content: m.content + chunk } : m,
          ),
        }))
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao chamar a API.'
      updateConversation(conversationId, (c) => ({
        ...c,
        messages: c.messages.map((m) =>
          m.id === assistantMessage.id ? { ...m, content: message } : m,
        ),
      }))
      if (getToken() === null) setHasToken(false)
    } finally {
      setIsStreaming(false)
    }
  }

  const hasMessages = activeConversation.messages.length > 0

  if (!hasToken) {
    return (
      <TokenGate
        onSubmit={(credits) => {
          setHasToken(true)
          if (credits) setCredits(credits)
        }}
      />
    )
  }

  return (
    <div className="flex h-screen bg-white dark:bg-neutral-900">
      <Sidebar
        conversations={conversations}
        activeId={activeConversation.id}
        credits={credits}
        onNewConversation={handleNewConversation}
        onSelectConversation={setActiveId}
        onLogout={handleLogout}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        {hasMessages ? (
          <>
            <div ref={scrollRef} className="flex-1 overflow-y-auto">
              <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
                {activeConversation.messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}
              </div>
            </div>
            <div className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-4 py-4">
              <div className="mx-auto max-w-3xl">
                <ChatInput onSend={handleSend} disabled={isStreaming} />
                <p className="mt-2 text-center text-xs text-neutral-400">
                  As respostas são geradas pela API da Claude através do seu backend.
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-4">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white">
              <Sparkles className="h-6 w-6" />
            </div>
            <h1 className="mb-8 text-3xl font-semibold text-neutral-800 dark:text-neutral-100">
              Como posso ajudar hoje?
            </h1>
            <div className="w-full max-w-2xl">
              <ChatInput onSend={handleSend} disabled={isStreaming} />
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
