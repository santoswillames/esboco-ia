export interface Outline {
  id: string
  title: string
  content: Block[]
  createdAt: Date
  updatedAt: Date
}

export interface Block {
  id: string
  type: BlockType
  content: string
}

export type BlockType = 
  | 'paragraph'
  | 'heading1'
  | 'heading2'
  | 'heading3'
  | 'bulletList'
  | 'numberedList'
  | 'quote'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}
