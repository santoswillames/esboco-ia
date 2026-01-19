'use client'

import { useState } from 'react'
import { Plus, FileText, Sparkles, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import type { Outline } from '@/lib/types'

interface AppSidebarProps {
  outlines: Outline[]
  selectedOutline: Outline | null
  onNewOutline: () => void
  onSelectOutline: (outline: Outline) => void
  autocompleteEnabled: boolean
  onToggleAutocomplete: (enabled: boolean) => void
}

export function AppSidebar({
  outlines,
  selectedOutline,
  onNewOutline,
  onSelectOutline,
  autocompleteEnabled,
  onToggleAutocomplete,
}: AppSidebarProps) {
  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-sidebar">
      {/* Logo */}
      <div className="flex items-center gap-2 border-b border-border px-4 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <BookOpen className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="font-semibold text-sidebar-foreground">Esboço Bíblico</span>
      </div>

      {/* New Outline Button */}
      <div className="p-4">
        <Button 
          onClick={onNewOutline} 
          className="w-full justify-start gap-2"
          variant="default"
        >
          <Plus className="h-4 w-4" />
          Novo Esboço
        </Button>
      </div>

      {/* Outlines List */}
      <div className="flex-1 overflow-y-auto px-2">
        <div className="mb-2 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Esboços Salvos
        </div>
        {outlines.length === 0 ? (
          <div className="px-2 py-4 text-center text-sm text-muted-foreground">
            Nenhum esboço ainda
          </div>
        ) : (
          <div className="space-y-1">
            {outlines.map((outline) => (
              <button
                key={outline.id}
                onClick={() => onSelectOutline(outline)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors',
                  'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                  selectedOutline?.id === outline.id
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground'
                )}
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span className="truncate">{outline.title || 'Sem título'}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Autocomplete Toggle */}
      <div className="border-t border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-sidebar-foreground">Autocomplete IA</span>
          </div>
          <Switch
            checked={autocompleteEnabled}
            onCheckedChange={onToggleAutocomplete}
          />
        </div>
      </div>
    </aside>
  )
}
