"use client";

import { useState, useCallback } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { AIChat } from "@/components/ai-chat";
import { OutlineEditor } from "@/components/outline-editor";
import type { Outline } from "@/lib/types";

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function createNewOutline(): Outline {
  return {
    id: generateId(),
    title: "",
    content: [
      {
        id: generateId(),
        type: "paragraph",
        content: "",
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// Mock initial outlines for demonstration
const initialOutlines: Outline[] = [
  {
    id: "1",
    title: "A Parábola do Semeador",
    content: [
      { id: "a1", type: "heading1", content: "A Parábola do Semeador" },
      { id: "a2", type: "paragraph", content: "Texto base: Mateus 13:1-23" },
      { id: "a3", type: "heading2", content: "Introdução" },
      {
        id: "a4",
        type: "paragraph",
        content:
          "Jesus usava parábolas para ensinar verdades espirituais profundas de forma acessível.",
      },
    ],
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    title: "O Sermão do Monte",
    content: [
      { id: "b1", type: "heading1", content: "As Bem-Aventuranças" },
      { id: "b2", type: "paragraph", content: "Texto base: Mateus 5:1-12" },
    ],
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-12"),
  },
];

export default function Home() {
  const [outlines, setOutlines] = useState<Outline[]>(initialOutlines);
  const [selectedOutline, setSelectedOutline] = useState<Outline | null>(null);
  const [autocompleteEnabled, setAutocompleteEnabled] = useState(true);

  const handleNewOutline = useCallback(() => {
    const newOutline = createNewOutline();
    setOutlines((prev) => [newOutline, ...prev]);
    setSelectedOutline(newOutline);
  }, []);

  const handleSelectOutline = useCallback((outline: Outline) => {
    setSelectedOutline(outline);
  }, []);

  const handleUpdateOutline = useCallback((updatedOutline: Outline) => {
    setOutlines((prev) =>
      prev.map((o) => (o.id === updatedOutline.id ? updatedOutline : o)),
    );
    setSelectedOutline(updatedOutline);
  }, []);

  const handleToggleAutocomplete = useCallback((enabled: boolean) => {
    setAutocompleteEnabled(enabled);
  }, []);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <AppSidebar
        outlines={outlines}
        selectedOutline={selectedOutline}
        onNewOutline={handleNewOutline}
        onSelectOutline={handleSelectOutline}
        autocompleteEnabled={autocompleteEnabled}
        onToggleAutocomplete={handleToggleAutocomplete}
      />

      {/* Main Content */}
      <main className="flex flex-1 flex-col gap-4 overflow-hidden p-4 lg:flex-row">
        {/* Chat Section */}
        <section className="flex h-1/2 flex-col lg:h-full lg:w-1/2">
          <AIChat />
        </section>

        {/* Editor Section */}
        <section className="flex h-1/2 flex-col lg:h-full lg:w-1/2">
          <OutlineEditor
            outline={selectedOutline}
            onUpdate={handleUpdateOutline}
            autocompleteEnabled={autocompleteEnabled}
          />
        </section>
      </main>
    </div>
  );
}
