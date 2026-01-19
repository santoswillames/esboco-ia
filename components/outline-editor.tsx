"use client";

import React from "react";

import { useState, useCallback, useRef, useEffect } from "react";
import { FileText } from "lucide-react";
import { EditorBlock } from "./editor-block";
import { EditorToolbar } from "./editor-toolbar";
import type { Block, BlockType, Outline } from "@/lib/types";

interface OutlineEditorProps {
  outline: Outline | null;
  onUpdate: (outline: Outline) => void;
  autocompleteEnabled: boolean;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function OutlineEditor({
  outline,
  onUpdate,
  autocompleteEnabled,
}: OutlineEditorProps) {
  const [focusedBlockId, setFocusedBlockId] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string>("");
  const [isFetching, setIsFetching] = useState(false);
  const [toolbarVisible, setToolbarVisible] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ top: 0, left: 0 });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchSuggestion = useCallback(
    async (title: string, content: string, currentText: string) => {
      if (!autocompleteEnabled || currentText.length < 3) {
        setSuggestion("");
        return;
      }

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsFetching(true);

      try {
        const response = await fetch("/api/autocomplete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: currentText, // ⚠️ alinhado com o backend
            enabled: autocompleteEnabled,
          }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          setSuggestion("");
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let result = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          result += chunk;
          setSuggestion(result);
        }
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("Autocomplete error:", error);
        }
        setSuggestion("");
      } finally {
        setIsFetching(false);
      }
    },
    [autocompleteEnabled],
  );

  const handleBlockChange = useCallback(
    (blockId: string, newContent: string) => {
      if (!outline) return;

      const updatedBlocks = outline.content.map((block) =>
        block.id === blockId ? { ...block, content: newContent } : block,
      );

      const updatedOutline: Outline = {
        ...outline,
        content: updatedBlocks,
        updatedAt: new Date(),
      };

      onUpdate(updatedOutline);

      // Clear existing suggestion when typing
      setSuggestion("");

      // Debounce autocomplete request
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(() => {
        const allContent = updatedBlocks.map((b) => b.content).join("\n");
        fetchSuggestion(outline.title, allContent, newContent);
      }, 500);
    },
    [outline, onUpdate, fetchSuggestion],
  );

  const handleKeyDown = useCallback(
    (blockId: string, e: React.KeyboardEvent) => {
      if (!outline) return;

      const block = outline.content.find((b) => b.id === blockId);
      if (!block) return;

      // Accept suggestion with Tab
      if (e.key === "Tab" && suggestion && autocompleteEnabled) {
        e.preventDefault();
        const updatedBlocks = outline.content.map((b) =>
          b.id === blockId ? { ...b, content: b.content + suggestion } : b,
        );
        onUpdate({
          ...outline,
          content: updatedBlocks,
          updatedAt: new Date(),
        });
        setSuggestion("");
        return;
      }

      // Create new block on Enter
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        const blockIndex = outline.content.findIndex((b) => b.id === blockId);
        const newBlock: Block = {
          id: generateId(),
          type: "paragraph",
          content: "",
        };
        const updatedBlocks = [
          ...outline.content.slice(0, blockIndex + 1),
          newBlock,
          ...outline.content.slice(blockIndex + 1),
        ];
        onUpdate({
          ...outline,
          content: updatedBlocks,
          updatedAt: new Date(),
        });
        setSuggestion("");
        setTimeout(() => setFocusedBlockId(newBlock.id), 0);
        return;
      }

      // Delete empty block on Backspace
      if (
        e.key === "Backspace" &&
        block.content === "" &&
        outline.content.length > 1
      ) {
        e.preventDefault();
        const blockIndex = outline.content.findIndex((b) => b.id === blockId);
        const updatedBlocks = outline.content.filter((b) => b.id !== blockId);
        onUpdate({
          ...outline,
          content: updatedBlocks,
          updatedAt: new Date(),
        });
        if (blockIndex > 0) {
          setFocusedBlockId(outline.content[blockIndex - 1].id);
        }
      }
    },
    [outline, onUpdate, suggestion, autocompleteEnabled],
  );

  const handleTitleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!outline) return;
      onUpdate({
        ...outline,
        title: e.target.value,
        updatedAt: new Date(),
      });
    },
    [outline, onUpdate],
  );

  const handleFormatText = useCallback(
    (format: "bold" | "italic" | "underline") => {
      // Text formatting would be handled here
      // For now, this is a placeholder for future implementation
    },
    [],
  );

  const handleChangeBlockType = useCallback(
    (type: BlockType) => {
      if (!outline || !focusedBlockId) return;

      const updatedBlocks = outline.content.map((block) =>
        block.id === focusedBlockId ? { ...block, type } : block,
      );

      onUpdate({
        ...outline,
        content: updatedBlocks,
        updatedAt: new Date(),
      });
    },
    [outline, focusedBlockId, onUpdate],
  );

  const getCurrentBlockType = (): BlockType => {
    if (!outline || !focusedBlockId) return "paragraph";
    const block = outline.content.find((b) => b.id === focusedBlockId);
    return block?.type || "paragraph";
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  if (!outline) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-xl border border-border bg-card p-8 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <FileText className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="mb-2 font-medium text-foreground">
          Nenhum esboço selecionado
        </h3>
        <p className="max-w-sm text-sm text-muted-foreground">
          Crie um novo esboço clicando em &quot;Novo Esboço&quot; na barra
          lateral ou selecione um esboço existente.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-border bg-card">
      {/* Title */}
      <div className="border-b border-border px-6 py-4">
        <input
          type="text"
          value={outline.title}
          onChange={handleTitleChange}
          placeholder="Título do esboço..."
          className="w-full bg-transparent text-2xl font-bold outline-none placeholder:text-muted-foreground/50"
        />
      </div>

      {/* Editor Content */}
      <div className="flex-1 space-y-2 overflow-y-auto px-6 py-4">
        {outline.content.map((block) => (
          <EditorBlock
            key={block.id}
            block={block}
            onChange={(content) => handleBlockChange(block.id, content)}
            onKeyDown={(e) => handleKeyDown(block.id, e)}
            onFocus={() => setFocusedBlockId(block.id)}
            onBlur={() => {
              // Delay to allow click on toolbar
              setTimeout(() => {
                if (focusedBlockId === block.id) {
                  setToolbarVisible(false);
                }
              }, 200);
            }}
            suggestion={focusedBlockId === block.id ? suggestion : ""}
            isShowingSuggestion={
              focusedBlockId === block.id && suggestion.length > 0
            }
            isFetching={focusedBlockId === block.id && isFetching}
            autocompleteEnabled={autocompleteEnabled}
          />
        ))}
      </div>

      {/* Autocomplete Status */}
      {autocompleteEnabled && (
        <div className="border-t border-border px-6 py-2">
          <p className="text-xs text-muted-foreground">
            {isFetching
              ? "IA sugerindo..."
              : "Pressione Tab para aceitar sugestões da IA"}
          </p>
        </div>
      )}

      {/* Floating Toolbar */}
      <EditorToolbar
        onFormatText={handleFormatText}
        onChangeBlockType={handleChangeBlockType}
        currentBlockType={getCurrentBlockType()}
        visible={toolbarVisible}
        position={toolbarPosition}
      />
    </div>
  );
}
