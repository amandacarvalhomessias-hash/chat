import { File, Sparkles, User } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import type { Message } from '../types'

export default function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user'
  const attachments = message.attachments ?? []

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white">
          <Sparkles className="h-4 w-4" />
        </div>
      )}

      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
          isUser
            ? 'bg-orange-500 text-white'
            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-100'
        }`}
      >
        {attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {attachments.map((attachment, index) =>
              attachment.kind === 'image' ? (
                <img
                  key={`${attachment.name}-${index}`}
                  src={`data:${attachment.mediaType};base64,${attachment.data}`}
                  alt={attachment.name}
                  className="h-24 w-24 rounded-lg object-cover"
                />
              ) : (
                <div
                  key={`${attachment.name}-${index}`}
                  className="flex items-center gap-1.5 rounded-lg bg-black/10 px-2.5 py-1.5 text-xs"
                >
                  <File className="h-3.5 w-3.5 shrink-0" />
                  <span className="max-w-[160px] truncate">{attachment.name}</span>
                </div>
              ),
            )}
          </div>
        )}
        {isUser ? (
          message.content && <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-pre:my-2">
            <ReactMarkdown>{message.content || ' '}</ReactMarkdown>
          </div>
        )}
      </div>

      {isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-300 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  )
}
