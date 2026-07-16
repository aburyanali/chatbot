export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatRequest {
  message: string;
  conversation?: ChatMessage[];
}

export interface KnowledgeDocument {
  id: string;
  file: string;
  path: string;
  title: string;
  content: string;
  tokens: string[];
}

export interface RetrievalResult {
  document: KnowledgeDocument;
  score: number;
}
