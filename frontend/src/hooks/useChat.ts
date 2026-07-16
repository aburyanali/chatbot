import { useCallback, useRef, useState } from "react";
import { streamChatResponse } from "../lib/api";
import type { ChatAction, ChatMessage, ReceptionistState } from "../types/chat";

const welcomeMessage: ChatMessage = {
  id: crypto.randomUUID(),
  role: "assistant",
  content: "Welcome to Good Life Clinic! I’m your AI Clinic Receptionist. I can answer clinic questions, help book appointments, and guide you with cancellations or rescheduling.",
  status: "sent",
  createdAt: new Date().toISOString()
};

export function useChat(apiUrl: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [isTyping, setIsTyping] = useState(false);
  const [receptionistState, setReceptionistState] = useState<ReceptionistState>({ stage: "idle" });
  const abortRef = useRef<AbortController | null>(null);
  const lastUserMessageRef = useRef<string>("");

  const sendMessage = useCallback(
    async (content: string) => {
      const trimmed = content.trim();
      if (!trimmed || isTyping) return;

      lastUserMessageRef.current = trimmed;
      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: trimmed,
        status: "sent",
        createdAt: new Date().toISOString()
      };
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "",
        status: "streaming",
        createdAt: new Date().toISOString()
      };

      const conversation = messages
        .filter((message) => message.status !== "error")
        .map(({ role, content }) => ({ role, content }));

      setMessages((current) => [...current, userMessage, assistantMessage]);
      setIsTyping(true);
      abortRef.current = new AbortController();

      try {
        await streamChatResponse(
          apiUrl,
          trimmed,
          conversation,
          receptionistState,
          {
            onDelta: (delta) => {
              setMessages((current) =>
                current.map((message) =>
                  message.id === assistantMessage.id
                    ? { ...message, content: message.content + delta }
                    : message
                )
              );
            },
            onAction: (action: ChatAction) => {
              setMessages((current) =>
                current.map((message) =>
                  message.id === assistantMessage.id ? { ...message, action } : message
                )
              );
            },
            onState: (state) => {
              setReceptionistState(state);
            },
            onDone: () => {
              setMessages((current) =>
                current.map((message) =>
                  message.id === assistantMessage.id ? { ...message, status: "sent" } : message
                )
              );
              setIsTyping(false);
            },
            onError: (error) => {
              setMessages((current) =>
                current.map((message) =>
                  message.id === assistantMessage.id
                    ? { ...message, content: error, status: "error" }
                    : message
                )
              );
              setIsTyping(false);
            }
          },
          abortRef.current.signal
        );
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantMessage.id
              ? {
                  ...message,
                  content: "The clinic receptionist is unavailable right now. Please try again.",
                  status: "error"
                }
              : message
          )
        );
        setIsTyping(false);
      }
    },
    [apiUrl, isTyping, messages, receptionistState]
  );

  const retry = useCallback(() => {
    const last = lastUserMessageRef.current;
    setMessages((current) => current.filter((message) => message.status !== "error"));
    void sendMessage(last);
  }, [sendMessage]);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    setMessages([{ ...welcomeMessage, id: crypto.randomUUID(), createdAt: new Date().toISOString() }]);
    setReceptionistState({ stage: "idle" });
    setIsTyping(false);
  }, []);

  return { messages, isTyping, sendMessage, retry, clear };
}
