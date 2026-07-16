import { useAutoScroll } from "../hooks/useAutoScroll";
import type { ChatMessage } from "../types/chat";
import { ChatBubble } from "./ChatBubble";

interface ChatMessagesProps {
  messages: ChatMessage[];
  apiUrl: string;
  onRetry: () => void;
  onSelectAction: (value: string) => void;
}

export function ChatMessages({ messages, apiUrl, onRetry, onSelectAction }: ChatMessagesProps) {
  const scrollRef = useAutoScroll(messages);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
      {messages.map((message) => (
        <ChatBubble
          key={message.id}
          message={message}
          apiUrl={apiUrl}
          onRetry={onRetry}
          onSelectAction={onSelectAction}
        />
      ))}
    </div>
  );
}
