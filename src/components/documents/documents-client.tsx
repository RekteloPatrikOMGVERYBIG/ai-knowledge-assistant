"use client";

import { useState, useMemo } from "react";
import type { Document } from "@/lib/types";
import { DocumentCard } from "./document-card";
import { NewDocumentModal } from "./new-document-modal";
import Link from "next/link";

export function DocumentsClient({
  initialDocuments,
  knowledgeBaseId,
  knowledgeBaseName,
}: {
  initialDocuments: Document[];
  knowledgeBaseId?: string;
  knowledgeBaseName?: string;
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDocuments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return initialDocuments;

    return initialDocuments.filter((doc) =>
      doc.title.toLowerCase().includes(query)
    );
  }, [initialDocuments, searchQuery]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8 sm:py-12 animate-enter">
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">{knowledgeBaseName ? "Knowledge base" : "Sources"}</p>
          <h1 className="text-3xl font-semibold tracking-tight text-white">{knowledgeBaseName ?? "Documents"}</h1>
          <p className="mt-2 text-sm text-slate-400">
            {knowledgeBaseName ? "Add documents, then ask one question across all of them" : "Add text or a link to start asking questions"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {knowledgeBaseId && (
            <Link href={`/dashboard/knowledge-bases/${knowledgeBaseId}/chat`} className="button-secondary border border-indigo-400/40 text-indigo-200 hover:bg-indigo-500/10">
              Open chat
            </Link>
          )}
          <button
            onClick={() => setModalOpen(true)}
            className="button-primary shrink-0"
          >
            + New document
          </button>
        </div>
      </div>

      {initialDocuments.length > 0 && (
        <div className="relative mb-6 max-w-sm">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="w-full rounded-lg border border-white/10 bg-white/5 py-2 pl-10 pr-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      )}

      {initialDocuments.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.025] py-24">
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
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
          </div>
          <p className="mb-1 text-sm font-medium text-slate-300">
            No documents yet
          </p>
          <p className="text-sm text-slate-500">
            Click &quot;New document&quot; to add your first one
          </p>
        </div>
      ) : filteredDocuments.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 py-24">
          <p className="text-sm font-medium text-slate-300">
            No documents match &quot;{searchQuery}&quot;
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((doc) => (
            <DocumentCard key={doc.id} document={doc} />
          ))}
        </div>
      )}

      <NewDocumentModal knowledgeBaseId={knowledgeBaseId} open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
