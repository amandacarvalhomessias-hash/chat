import { ArrowUp, File, Paperclip, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import type { Attachment } from '../types'

const ALLOWED_TYPES: Record<string, Attachment['kind']> = {
  'image/png': 'image',
  'image/jpeg': 'image',
  'image/gif': 'image',
  'image/webp': 'image',
  'application/pdf': 'document',
}
const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024

interface ChatInputProps {
  onSend: (text: string, attachments: Attachment[]) => void
  disabled?: boolean
  placeholder?: string
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result.slice(result.indexOf(',') + 1))
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export default function ChatInput({
  onSend,
  disabled,
  placeholder = 'Envie uma mensagem...',
}: ChatInputProps) {
  const [value, setValue] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [attachmentError, setAttachmentError] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleSend = () => {
    const trimmed = value.trim()
    if ((!trimmed && attachments.length === 0) || disabled) return
    onSend(trimmed, attachments)
    setValue('')
    setAttachments([])
    setAttachmentError(null)
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (files.length === 0) return

    setAttachmentError(null)
    const accepted: Attachment[] = []

    for (const file of files) {
      const kind = ALLOWED_TYPES[file.type]
      if (!kind) {
        setAttachmentError(`Tipo de arquivo não suportado: ${file.name}`)
        continue
      }
      if (file.size > MAX_ATTACHMENT_BYTES) {
        setAttachmentError(`${file.name} passa do limite de 5MB`)
        continue
      }
      accepted.push({
        kind,
        mediaType: file.type,
        data: await readFileAsBase64(file),
        name: file.name,
      })
    }

    if (accepted.length > 0) setAttachments((prev) => [...prev, ...accepted])
  }

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="rounded-2xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-2 shadow-sm">
      {attachments.length > 0 && (
        <div className="mb-1.5 flex flex-wrap gap-2 px-1">
          {attachments.map((attachment, index) => (
            <div
              key={`${attachment.name}-${index}`}
              className="relative flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 py-1 pl-1 pr-2 text-xs text-neutral-600 dark:text-neutral-300"
            >
              {attachment.kind === 'image' ? (
                <img
                  src={`data:${attachment.mediaType};base64,${attachment.data}`}
                  alt={attachment.name}
                  className="h-8 w-8 rounded object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded bg-neutral-200 dark:bg-neutral-700">
                  <File className="h-4 w-4" />
                </div>
              )}
              <span className="max-w-[120px] truncate">{attachment.name}</span>
              <button
                type="button"
                onClick={() => removeAttachment(index)}
                className="text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {attachmentError && (
        <p className="mb-1.5 px-1 text-xs text-red-500">{attachmentError}</p>
      )}

      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp,application/pdf"
          multiple
          hidden
          onChange={handleFiles}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-neutral-500 dark:text-neutral-400 transition-colors disabled:opacity-30 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
          <Paperclip className="h-4 w-4" />
        </button>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => {
            setValue(event.target.value)
            const el = event.target
            el.style.height = 'auto'
            el.style.height = `${Math.min(el.scrollHeight, 200)}px`
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          className="max-h-[200px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={disabled || (!value.trim() && attachments.length === 0)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white transition-opacity disabled:opacity-30 hover:bg-orange-600"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
