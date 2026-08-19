"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { KnowledgeBase } from "@/lib/types";

export function KnowledgeBaseActions({ knowledgeBase }: { knowledgeBase: KnowledgeBase }) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [name, setName] = useState(knowledgeBase.name);
  const [description, setDescription] = useState(knowledgeBase.description ?? "");
  const [error, setError] = useState<string | null>(null);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    const response = await fetch(`/api/knowledge-bases/${knowledgeBase.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    const data = await response.json();
    if (!response.ok) return setError(data.error ?? "Could not save changes");
    setIsEditing(false);
    router.refresh();
  }

  async function remove() {
    if (!window.confirm(`Delete “${knowledgeBase.name}”? Documents and chats inside it will be permanently deleted.`)) return;
    setIsDeleting(true);
    const response = await fetch(`/api/knowledge-bases/${knowledgeBase.id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("Could not delete the knowledge base");
      setIsDeleting(false);
      return;
    }
    router.refresh();
  }

  return <>
    <div className="absolute right-4 top-4 z-10 flex gap-1 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
      <button onClick={() => setIsEditing(true)} className="rounded-lg border border-white/10 bg-slate-900/80 px-2 py-1 text-xs text-slate-300 hover:text-white" aria-label="Edit knowledge base">Edit</button>
      <button onClick={remove} disabled={isDeleting} className="rounded-lg border border-white/10 bg-slate-900/80 px-2 py-1 text-xs text-slate-300 hover:border-red-400/50 hover:text-red-300 disabled:opacity-50" aria-label="Delete knowledge base">{isDeleting ? "…" : "Delete"}</button>
    </div>
    {isEditing && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <form onSubmit={save} className="animate-pop w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">Settings</p><h2 className="mt-2 text-xl font-semibold text-white">Edit knowledge base</h2>
        <label className="field-label mt-5">Name</label><input autoFocus value={name} onChange={(event) => setName(event.target.value)} className="field-input" />
        <label className="field-label mt-4">Description</label><textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="field-input resize-none" />
        {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
        <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setIsEditing(false)} className="button-secondary">Cancel</button><button disabled={!name.trim()} className="button-primary">Save changes</button></div>
      </form>
    </div>}
  </>;
}
