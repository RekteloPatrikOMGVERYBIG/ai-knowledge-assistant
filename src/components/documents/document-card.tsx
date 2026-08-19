"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Document } from "@/lib/types";

const statusConfig: Record<Document["status"], { label: string; className: string }> = {
  processing: {
    label: "Processing",
    className: "bg-amber-500/10 text-amber-400",
  },
  ready: {
    label: "Ready",
    className: "bg-emerald-500/10 text-emerald-400",
  },
  failed: {
    label: "Failed",
    className: "bg-red-500/10 text-red-400",
  },
};

export function DocumentCard({ document }: { document: Document }) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const status = statusConfig[document.status];
  const isClickable = document.status === "ready";

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/documents/${document.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        setIsDeleting(false);
        setConfirmOpen(false);
        return;
      }

      router.refresh();
    } catch {
      setIsDeleting(false);
      setConfirmOpen(false);
    }
  }

  function openConfirm(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setConfirmOpen(true);
  }

  function closeConfirm(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setConfirmOpen(false);
  }

  const cardBody = (
    <div
      className={`group card-lift relative rounded-2xl border border-white/10 bg-slate-900/55 p-5 ${
        isClickable
          ? "cursor-pointer hover:border-indigo-500/50 hover:bg-white/[0.07]"
          : "opacity-70"
      }`}
    >
      <button
        onClick={openConfirm}
        className="absolute right-3 top-3 rounded-md p-1 text-slate-500 opacity-0 transition hover:bg-white/10 hover:text-red-400 group-hover:opacity-100"
        aria-label="Delete document"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
          />
        </svg>
      </button>

      <div className="mb-3 flex items-start justify-between gap-2 pr-6">
        <h3 className="line-clamp-2 text-sm font-medium text-white">
          {document.title}
        </h3>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      <div className="border-t border-white/5 pt-3 flex items-center gap-1.5 text-xs text-slate-500">
        {document.source_type === "url" ? (
          <>
            <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.5 10.5L21 3m0 0h-5.25M21 3v5.25M6.75 21H5.25A2.25 2.25 0 013 18.75V5.25A2.25 2.25 0 015.25 3H10"
              />
            </svg>
            <span className="truncate">{document.source_url}</span>
          </>
        ) : (
          <>
            <svg className="h-3.5 w-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25"
              />
            </svg>
            <span>Text document</span>
          </>
        )}
      </div>

      {confirmOpen && (
        <div
          onClick={(e) => e.preventDefault()}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-slate-900/95 p-4 backdrop-blur-sm"
        >
          <p className="text-center text-sm text-slate-200">
            Delete this document?
          </p>
          <div className="flex gap-2">
            <button
              onClick={closeConfirm}
              disabled={isDeleting}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (!isClickable) return cardBody;

  return <Link href={`/dashboard/documents/${document.id}`}>{cardBody}</Link>;
}
