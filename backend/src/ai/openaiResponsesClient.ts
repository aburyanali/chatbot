import type { ChatMessage, RetrievalResult } from "../types/chat.js";
import { env } from "../config/env.js";
import { SYSTEM_PROMPT } from "./systemPrompt.js";

function buildContext(results: RetrievalResult[]): string {
  return results
    .map((result, index) => {
      const doc = result.document;
      return `SOURCE ${index + 1}: ${doc.file} > ${doc.path} > ${doc.title}\n${doc.content}`;
    })
    .join("\n\n");
}

function toInputMessages(message: string, conversation: ChatMessage[], results: RetrievalResult[]) {
  const context = buildContext(results);
  const boundedConversation = conversation.slice(-env.CHAT_CONTEXT_LIMIT);

  return [
    ...boundedConversation.map((item) => ({
      role: item.role,
      content: item.content
    })),
    {
      role: "user",
      content: `Knowledge base context:\n${context}\n\nQuestion:\n${message}`
    }
  ];
}

export async function createStreamingClinicResponse(
  message: string,
  conversation: ChatMessage[],
  results: RetrievalResult[]
): Promise<Response> {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: env.OPENAI_MODEL,
      instructions: SYSTEM_PROMPT,
      input: toInputMessages(message, conversation, results),
      stream: true,
      stream_options: {
        include_obfuscation: false
      },
      store: false,
      temperature: 0.2,
      max_output_tokens: 650
    })
  });

  if (!response.ok || !response.body) {
    const detail = await response.text();
    throw new Error(`OpenAI Responses API error: ${response.status} ${detail}`);
  }

  return response;
}
