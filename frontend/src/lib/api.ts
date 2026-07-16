import type { ChatAction, ChatMessage, ReceptionistState } from "../types/chat";

type StreamCallbacks = {
  onDelta: (content: string) => void;
  onAction: (action: ChatAction) => void;
  onState: (state: ReceptionistState) => void;
  onDone: () => void;
  onError: (message: string) => void;
};

export async function streamChatResponse(
  apiUrl: string,
  message: string,
  conversation: Pick<ChatMessage, "role" | "content">[],
  receptionistState: ReceptionistState,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
) {
  const response = await fetch(`${apiUrl.replace(/\/$/, "")}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, conversation, receptionistState }),
    signal
  });

  if (!response.ok || !response.body) {
    callbacks.onError("The clinic assistant is unavailable right now. Please try again.");
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split("\n\n");
    buffer = chunks.pop() ?? "";

    for (const chunk of chunks) {
      const event = chunk.match(/^event:\s*(.+)$/m)?.[1];
      const data = chunk.match(/^data:\s*(.+)$/m)?.[1];
      if (!event || !data) continue;

      const parsed = JSON.parse(data) as { content?: string; message?: string };
      if (event === "delta" && parsed.content) callbacks.onDelta(parsed.content);
      if (event === "action") callbacks.onAction(parsed as ChatAction);
      if (event === "state") callbacks.onState(parsed as ReceptionistState);
      if (event === "done") callbacks.onDone();
      if (event === "error") callbacks.onError(parsed.message ?? "Something went wrong.");
    }
  }
}
