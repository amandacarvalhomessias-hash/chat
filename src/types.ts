export type Role = 'user' | 'assistant'

export type AttachmentKind = 'image' | 'document'

export interface Attachment {
  kind: AttachmentKind
  mediaType: string
  data: string
  name: string
}

export interface Message {
  id: string
  role: Role
  content: string
  attachments?: Attachment[]
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
}
