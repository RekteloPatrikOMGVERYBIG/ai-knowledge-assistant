"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import type { Document, KnowledgeBase, Chat, ChatMessage } from "@/lib/types";
import { ChatMessageItem } from "./chat-message";

export function ChatView({
  document,
  knowledgeBase,
  initialChat,
  initialMessages,
}: {
  document?: Document;
  knowledgeBase?: KnowledgeBase;
  initialChat: Chat | null;
  initialMessages: ChatMessage[];
}) {
  const isKnowledgeBaseChat = Boolean(knowledgeBase);
  const chatTitle = knowledgeBase?.name ?? document!.title;
  const [chatId, setChatId] = useState<string | null>(
    initialChat?.id ?? null
  );
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    setError(null);
    setIsSending(true);

    // Optimistically show the user's message right away.
    const optimisticUserMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: "user",
      content: trimmed,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUserMessage]);
    setInput("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: document?.id,
          knowledgeBaseId: knowledgeBase?.id,
          chatId: chatId ?? undefined,
          message: trimmed,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        // Roll back the optimistic message on failure.
        setMessages((prev) =>
          prev.filter((m) => m.id !== optimisticUserMessage.id)
        );
        setIsSending(false);
        return;
      }

      if (!chatId) {
        setChatId(data.chatId);
      }

      setMessages((prev) => [...prev, data.message]);
    } catch {
      setError("Network error — please try again");
      setMessages((prev) =>
        prev.filter((m) => m.id !== optimisticUserMessage.id)
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center gap-3 border-b border-white/10 px-6 py-4">
        <Link
          href="/dashboard"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
          aria-label="Back to documents"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5L8.25 12l7.5-7.5"
            />
          </svg>
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-base font-medium text-white">
            {chatTitle}
          </h1>
          {isKnowledgeBaseChat ? (
            <p className="truncate text-xs text-slate-500">Knowledge base</p>
          ) : document!.source_type === "url" && document!.source_url && (
            <p className="truncate text-xs text-slate-500">
              {document!.source_url}
            </p>
          )}
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white/5">
              <svg
                className="h-7 w-7 text-slate-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.5-1.185A8.959 8.959 0 013 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                />
              </svg>
            </div>
            <p className="mb-1 text-sm font-medium text-slate-300">
              Ask anything about this {isKnowledgeBaseChat ? "knowledge base" : "document"}
            </p>
            <p className="text-sm text-slate-500">
              Answers are based only on the content you added
            </p>
          </div>
        ) : (
          <div className="mx-auto flex max-w-2xl flex-col gap-4">
            {messages.map((message) => (
              <ChatMessageItem key={message.id} message={message} />
            ))}
            {isSending && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-400">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <div className="border-t border-white/10 px-6 py-4">
        <div className="mx-auto max-w-2xl">
          {error && (
            <p className="mb-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
              {error}
            </p>
          )}
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask a question about this ${isKnowledgeBaseChat ? "knowledge base" : "document"}...`}
              disabled={isSending}
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isSending || input.trim().length === 0}
              className="rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-90 disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
