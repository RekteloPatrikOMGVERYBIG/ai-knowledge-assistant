import Link from "next/link";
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
  const status = statusConfig[document.status];
  const isClickable = document.status === "ready";

  const content = (
    <div
      className={`rounded-xl border border-white/10 bg-white/5 p-4 transition ${
        isClickable
          ? "cursor-pointer hover:border-indigo-500/50 hover:bg-white/[0.07]"
          : "opacity-70"
      }`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 text-sm font-medium text-white">
          {document.title}
        </h3>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${status.className}`}
        >
          {status.label}
        </span>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-slate-500">
        {document.source_type === "url" ? (
          <>
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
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
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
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
    </div>
  );

  if (!isClickable) return content;

  return <Link href={`/dashboard/documents/${document.id}`}>{content}</Link>;
}