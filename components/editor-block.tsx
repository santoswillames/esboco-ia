'use client'

import React from "react"

import { useRef, useEffect, useState, useCallback } from 'react'
import { GripVertical, Plus, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Block, BlockType } from '@/lib/types'

interface EditorBlockProps {
  block: Block
  onChange: (content: string) => void
  onKeyDown: (e: React.KeyboardEvent) => void
  onFocus: () => void
  onBlur: () => void
  suggestion: string
  isShowingSuggestion: boolean
  isFetching: boolean
  autocompleteEnabled: boolean
}

export function EditorBlock({
  block,
  onChange,
  onKeyDown,
  onFocus,
  onBlur,
  suggestion,
  isShowingSuggestion,
  isFetching,
  autocompleteEnabled,
}: EditorBlockProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [block.content, suggestion])

  const getBlockStyles = (): string => {
    switch (block.type) {
      case 'heading1':
        return 'text-3xl font-bold'
      case 'heading2':
        return 'text-2xl font-semibold'
      case 'heading3':
        return 'text-xl font-medium'
      case 'bulletList':
        return 'pl-6 before:content-["•"] before:absolute before:left-0 before:text-muted-foreground'
      case 'numberedList':
        return 'pl-6'
      case 'quote':
        return 'pl-4 border-l-4 border-primary/30 italic text-muted-foreground'
      default:
        return 'text-base'
    }
  }

  const getPlaceholder = (): string => {
    switch (block.type) {
      case 'heading1':
        return 'Título principal...'
      case 'heading2':
        return 'Subtítulo...'
      case 'heading3':
        return 'Seção...'
      case 'bulletList':
        return 'Item da lista...'
      case 'numberedList':
        return 'Item numerado...'
      case 'quote':
        return 'Citação bíblica...'
      default:
        return 'Escreva aqui... (Tab para aceitar sugestão da IA)'
    }
  }

  return (
    <div className="group relative flex items-start gap-2">
      {/* Drag Handle */}
      <div className="flex shrink-0 items-center gap-1 pt-1 opacity-0 transition-opacity group-hover:opacity-100">
        <button className="cursor-grab rounded p-1 hover:bg-muted">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
        <button className="rounded p-1 hover:bg-muted">
          <Plus className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      {/* Block Content */}
      <div className="relative min-w-0 flex-1">
        <textarea
          ref={textareaRef}
          value={block.content}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={getPlaceholder()}
          rows={1}
          className={cn(
            'w-full resize-none bg-transparent outline-none placeholder:text-muted-foreground/50',
            'leading-relaxed',
            getBlockStyles()
          )}
        />
        
        {/* Ghost Text Suggestion */}
        {isShowingSuggestion && suggestion && autocompleteEnabled && (
          <div 
            className={cn(
              'pointer-events-none absolute left-0 top-0 w-full whitespace-pre-wrap',
              'leading-relaxed',
              getBlockStyles()
            )}
          >
            <span className="invisible">{block.content}</span>
            <span className="text-muted-foreground/40">{suggestion}</span>
          </div>
        )}

        {/* AI Suggesting Indicator */}
        {isFetching && autocompleteEnabled && (
          <div className="absolute -right-6 top-1 flex items-center gap-1">
            <Sparkles className="h-3 w-3 animate-pulse text-primary" />
          </div>
        )}
      </div>
    </div>
  )
}
