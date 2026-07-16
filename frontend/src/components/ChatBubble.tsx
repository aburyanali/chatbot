import { Check, Copy, RotateCcw } from "lucide-react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import clsx from "clsx";
import type { ChatMessage } from "../types/chat";
import { ActionCards } from "./ActionCards";
import { TypingIndicator } from "./TypingIndicator";

interface ChatBubbleProps {
  message: ChatMessage;
  apiUrl: string;
  onRetry: () => void;
  onSelectAction: (value: string) => void;
}

export function ChatBubble({ message, apiUrl, onRetry, onSelectAction }: ChatBubbleProps) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  const copy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className={clsx("flex w-full gap-2 animate-chat-in", isUser ? "justify-end" : "justify-start")}>
      {!isUser && (
        <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-clinic-navy text-xs font-bold text-white ring-2 ring-teal-100">
          AI
        </div>
      )}
      <div
        className={clsx(
          "group max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 shadow-sm",
          isUser
            ? "rounded-br-md bg-clinic-teal text-white"
            : "rounded-bl-md bg-white text-slate-800 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700",
          message.status === "error" && "ring-2 ring-red-300"
        )}
      >
        {message.content ? (
          <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-ul:my-1">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        ) : (
          <TypingIndicator />
        )}
        {message.action && (
          <ActionCards action={message.action} apiUrl={apiUrl} onSelect={onSelectAction} />
        )}
        <div className={clsx("mt-2 text-[10px]", isUser ? "text-teal-50" : "text-slate-400")}>
          {new Date(message.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          {isUser && <span className="ml-1">✓✓</span>}
        </div>
        {!isUser && message.content && (
          <div className="mt-2 flex justify-end gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              onClick={copy}
              className="rounded-full p-1 text-slate-500 hover:bg-slate-100 hover:text-clinic-teal dark:hover:bg-slate-700"
              aria-label="Copy message"
              title="Copy message"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
            {message.status === "error" && (
              <button
                type="button"
                onClick={onRetry}
                className="rounded-full p-1 text-red-600 hover:bg-red-50"
                aria-label="Retry message"
                title="Retry"
              >
                <RotateCcw size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
