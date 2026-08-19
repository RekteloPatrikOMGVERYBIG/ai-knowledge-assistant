"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { KnowledgeBase } from "@/lib/types";
import { KnowledgeBaseActions } from "./knowledge-base-actions";

export function KnowledgeBasesClient({ knowledgeBases }: { knowledgeBases: KnowledgeBase[] }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function createKnowledgeBase(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/knowledge-bases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not create the knowledge base");
        return;
      }
      setIsOpen(false);
      setName("");
      setDescription("");
      router.push(`/dashboard/knowledge-bases/${data.knowledgeBase.id}`);
      router.refresh();
    } catch {
      setError("Network error - please try again");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-12 animate-enter">
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 px-6 py-8 shadow-2xl shadow-indigo-950/30 sm:px-9 sm:py-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="relative flex items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-indigo-300">Knowledge workspace</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Your knowledge, ready to answer.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">Group documents and ask grounded questions across all of them.</p>
        </div>
        <button onClick={() => setIsOpen(true)} className="button-primary shrink-0">
          + New knowledge base
        </button>
        </div>
      </div>

      {knowledgeBases.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.025] py-20 text-center">
          <p className="text-sm font-medium text-slate-300">No knowledge bases yet</p>
          <p className="mt-1 text-sm text-slate-500">Create one, then add your documents and URLs.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {knowledgeBases.map((knowledgeBase) => (
            <div key={knowledgeBase.id} className="group card-lift relative animate-enter overflow-hidden rounded-2xl border border-white/10 bg-slate-900/55 p-5">
              <KnowledgeBaseActions knowledgeBase={knowledgeBase} />
              <Link href={`/dashboard/knowledge-bases/${knowledgeBase.id}`} className="block">
                <div className="mb-8 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/30 to-violet-500/20 text-lg text-indigo-200">✦</div>
                <h2 className="text-lg font-semibold text-white">{knowledgeBase.name}</h2>
                <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-400">{knowledgeBase.description || "No description yet."}</p>
                <p className="mt-6 text-xs font-medium text-indigo-300">Open workspace →</p>
              </Link>
            </div>
          ))}
        </div>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <form onSubmit={createKnowledgeBase} className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-white">New knowledge base</h2>
            <p className="mt-1 text-sm text-slate-400">For example: Product documentation or Team handbook.</p>
            <label className="mt-5 block text-sm font-medium text-slate-300">Name</label>
            <input autoFocus value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" />
            <label className="mt-4 block text-sm font-medium text-slate-300">Description (optional)</label>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="mt-1.5 w-full resize-none rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white outline-none focus:border-indigo-500" />
            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" disabled={isSubmitting} onClick={() => setIsOpen(false)} className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-white/5">Cancel</button>
              <button disabled={isSubmitting || !name.trim()} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{isSubmitting ? "Creating..." : "Create"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
