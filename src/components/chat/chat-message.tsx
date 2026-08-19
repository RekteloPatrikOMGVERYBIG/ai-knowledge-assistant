import type { ChatMessage as ChatMessageType } from "@/lib/types";

export function ChatMessageItem({ message }: { message: ChatMessageType }) {
  const isUser = message.role === "user";
  const [answer, sources] = message.content.includes("\n\nSources:\n")
    ? message.content.split("\n\nSources:\n")
    : message.content.split("\n\nSources from this document:\n");

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm ${
          isUser
            ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
            : "border border-white/10 bg-white/5 text-slate-200"
        }`}
      >
        <p className="whitespace-pre-wrap">{isUser ? message.content : answer}</p>
        {!isUser && sources && (
          <details className="mt-3 border-t border-white/10 pt-2 text-xs text-slate-400">
            <summary className="cursor-pointer select-none font-medium text-indigo-300 hover:text-indigo-200">
              View retrieved sources
            </summary>
            <p className="mt-2 whitespace-pre-wrap leading-5">{sources}</p>
          </details>
        )}
      </div>
    </div>
  );
}
