import clsx from "clsx";
import { useChat } from "../hooks/useChat";
import { ChatHeader } from "./ChatHeader";
import { ChatMessages } from "./ChatMessages";
import { MessageInput } from "./MessageInput";
import { QuickReplies } from "./QuickReplies";

interface ChatWindowProps {
  apiUrl: string;
  clinicName: string;
  theme: "light" | "dark";
  suggestedQuestions: string[];
  onToggleTheme: () => void;
  onClose: () => void;
}

export function ChatWindow({
  apiUrl,
  clinicName,
  theme,
  suggestedQuestions,
  onToggleTheme,
  onClose
}: ChatWindowProps) {
  const { messages, isTyping, sendMessage, retry, clear } = useChat(apiUrl);

  return (
    <section
      className={clsx(
        "glc-chatbot-root fixed bottom-24 right-4 z-50 flex h-[min(720px,calc(100vh-8rem))] w-[calc(100vw-2rem)] max-w-[430px] flex-col overflow-hidden rounded-2xl bg-slate-50 shadow-widget ring-1 ring-slate-200 animate-chat-in dark:bg-slate-900 dark:ring-slate-700 sm:right-6",
        theme
      )}
      aria-label="Good Life Clinic chatbot"
    >
      <ChatHeader
        clinicName={clinicName}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onClear={clear}
        onClose={onClose}
      />
      <ChatMessages messages={messages} apiUrl={apiUrl} onRetry={retry} onSelectAction={sendMessage} />
      <QuickReplies questions={suggestedQuestions} disabled={isTyping} onSelect={sendMessage} />
      <MessageInput disabled={isTyping} onSend={sendMessage} />
    </section>
  );
}
