import { LogOut, MessageSquare, Plus, Sparkles } from 'lucide-react'
import CreditsBar from './CreditsBar'
import type { CreditsInfo } from '../lib/api'
import type { Conversation } from '../types'

interface SidebarProps {
  conversations: Conversation[]
  activeId: string | null
  credits: CreditsInfo | null
  onNewConversation: () => void
  onSelectConversation: (id: string) => void
  onLogout: () => void
}

export default function Sidebar({
  conversations,
  activeId,
  credits,
  onNewConversation,
  onSelectConversation,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col bg-neutral-50 dark:bg-neutral-950 border-r border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center gap-2 px-4 py-4">
        <Sparkles className="h-5 w-5 text-orange-500" />
        <span className="font-semibold text-neutral-800 dark:text-neutral-100">
          Claude Pró IA - Créditos
        </span>
      </div>

      <div className="px-3">
        <button
          type="button"
          onClick={onNewConversation}
          className="flex w-full items-center gap-2 rounded-lg border border-neutral-300 dark:border-neutral-700 px-3 py-2 text-sm font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Nova conversa
        </button>
      </div>

      <nav className="mt-4 flex-1 overflow-y-auto px-2">
        <p className="px-2 pb-1 text-xs font-medium uppercase tracking-wide text-neutral-400">
          Conversas
        </p>
        <ul className="space-y-0.5">
          {conversations.map((conversation) => (
            <li key={conversation.id}>
              <button
                type="button"
                onClick={() => onSelectConversation(conversation.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm truncate transition-colors ${
                  conversation.id === activeId
                    ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-50'
                    : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/60 dark:hover:bg-neutral-800/60'
                }`}
              >
                <MessageSquare className="h-4 w-4 shrink-0" />
                <span className="truncate">{conversation.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {credits && <CreditsBar credits={credits} />}

      <div className="border-t border-neutral-200 dark:border-neutral-800 p-3">
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>
    </aside>
  )
}
