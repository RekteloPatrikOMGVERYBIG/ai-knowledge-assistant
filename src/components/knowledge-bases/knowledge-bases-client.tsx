"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { KnowledgeBase } from "@/lib/types";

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
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Knowledge bases</h1>
          <p className="mt-1 text-sm text-slate-400">Group documents and ask questions across all of them</p>
        </div>
        <button onClick={() => setIsOpen(true)} className="rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-90">
          + New knowledge base
        </button>
      </div>

      {knowledgeBases.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 py-20 text-center">
          <p className="text-sm font-medium text-slate-300">No knowledge bases yet</p>
          <p className="mt-1 text-sm text-slate-500">Create one, then add your documents and URLs.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {knowledgeBases.map((knowledgeBase) => (
            <Link key={knowledgeBase.id} href={`/dashboard/knowledge-bases/${knowledgeBase.id}`} className="rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-indigo-500/50 hover:bg-white/[0.07]">
              <h2 className="text-base font-medium text-white">{knowledgeBase.name}</h2>
              <p className="mt-2 line-clamp-2 text-sm text-slate-400">{knowledgeBase.description || "No description"}</p>
            </Link>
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
