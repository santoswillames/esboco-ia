'use client'

import { Bold, Italic, Underline, Heading1, Heading2, Heading3, List, ListOrdered, Quote } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { BlockType } from '@/lib/types'

interface EditorToolbarProps {
  onFormatText: (format: 'bold' | 'italic' | 'underline') => void
  onChangeBlockType: (type: BlockType) => void
  currentBlockType: BlockType
  visible: boolean
  position: { top: number; left: number }
}

export function EditorToolbar({
  onFormatText,
  onChangeBlockType,
  currentBlockType,
  visible,
  position,
}: EditorToolbarProps) {
  if (!visible) return null

  return (
    <div
      className="fixed z-50 flex items-center gap-0.5 rounded-lg border border-border bg-popover p-1 shadow-lg"
      style={{
        top: position.top,
        left: position.left,
      }}
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => onFormatText('bold')}
      >
        <Bold className="h-4 w-4" />
        <span className="sr-only">Negrito</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => onFormatText('italic')}
      >
        <Italic className="h-4 w-4" />
        <span className="sr-only">Itálico</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        onClick={() => onFormatText('underline')}
      >
        <Underline className="h-4 w-4" />
        <span className="sr-only">Sublinhado</span>
      </Button>

      <div className="mx-1 h-6 w-px bg-border" />

      <Button
        variant={currentBlockType === 'heading1' ? 'secondary' : 'ghost'}
        size="icon"
        className="h-8 w-8"
        onClick={() => onChangeBlockType('heading1')}
      >
        <Heading1 className="h-4 w-4" />
        <span className="sr-only">Título 1</span>
      </Button>
      <Button
        variant={currentBlockType === 'heading2' ? 'secondary' : 'ghost'}
        size="icon"
        className="h-8 w-8"
        onClick={() => onChangeBlockType('heading2')}
      >
        <Heading2 className="h-4 w-4" />
        <span className="sr-only">Título 2</span>
      </Button>
      <Button
        variant={currentBlockType === 'heading3' ? 'secondary' : 'ghost'}
        size="icon"
        className="h-8 w-8"
        onClick={() => onChangeBlockType('heading3')}
      >
        <Heading3 className="h-4 w-4" />
        <span className="sr-only">Título 3</span>
      </Button>

      <div className="mx-1 h-6 w-px bg-border" />

      <Button
        variant={currentBlockType === 'bulletList' ? 'secondary' : 'ghost'}
        size="icon"
        className="h-8 w-8"
        onClick={() => onChangeBlockType('bulletList')}
      >
        <List className="h-4 w-4" />
        <span className="sr-only">Lista com marcadores</span>
      </Button>
      <Button
        variant={currentBlockType === 'numberedList' ? 'secondary' : 'ghost'}
        size="icon"
        className="h-8 w-8"
        onClick={() => onChangeBlockType('numberedList')}
      >
        <ListOrdered className="h-4 w-4" />
        <span className="sr-only">Lista numerada</span>
      </Button>
      <Button
        variant={currentBlockType === 'quote' ? 'secondary' : 'ghost'}
        size="icon"
        className="h-8 w-8"
        onClick={() => onChangeBlockType('quote')}
      >
        <Quote className="h-4 w-4" />
        <span className="sr-only">Citação</span>
      </Button>
    </div>
  )
}
