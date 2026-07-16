import type { KnowledgeDocument, RetrievalResult } from "../types/chat.js";
import { tokenize } from "../utils/text.js";

const DOMAIN_TERMS = new Set([
  "clinic",
  "doctor",
  "doctors",
  "dermatologist",
  "cardiologist",
  "pediatrician",
  "physician",
  "skin",
  "allergy",
  "allergies",
  "rash",
  "consult",
  "visit",
  "tomorrow",
  "today",
  "earliest",
  "reschedule",
  "cancel",
  "timing",
  "timings",
  "availability",
  "service",
  "services",
  "department",
  "departments",
  "treatment",
  "insurance",
  "contact",
  "address",
  "email",
  "phone",
  "map",
  "parking",
  "emergency",
  "appointment",
  "cancel",
  "cancellation",
  "policy",
  "working",
  "holiday",
  "mission",
  "vision",
  "faq",
  "fee",
  "fees",
  "navigation"
]);

const RETRIEVAL_STOPWORDS = new Set([
  "the",
  "and",
  "are",
  "you",
  "your",
  "for",
  "with",
  "about",
  "good",
  "life",
  "clinic"
]);

function retrievalTokens(text: string): string[] {
  return tokenize(text).filter((token) => !RETRIEVAL_STOPWORDS.has(token));
}

function cosine(queryTokens: string[], documentTokens: string[]): number {
  const queryCounts = new Map<string, number>();
  const docCounts = new Map<string, number>();

  for (const token of queryTokens) queryCounts.set(token, (queryCounts.get(token) ?? 0) + 1);
  for (const token of documentTokens) docCounts.set(token, (docCounts.get(token) ?? 0) + 1);

  let dot = 0;
  let queryMagnitude = 0;
  let docMagnitude = 0;

  for (const count of queryCounts.values()) queryMagnitude += count * count;
  for (const count of docCounts.values()) docMagnitude += count * count;
  for (const [token, count] of queryCounts) dot += count * (docCounts.get(token) ?? 0);

  if (!queryMagnitude || !docMagnitude) return 0;
  return dot / (Math.sqrt(queryMagnitude) * Math.sqrt(docMagnitude));
}

function fieldBoost(query: string, document: KnowledgeDocument): number {
  const haystack = `${document.file} ${document.path} ${document.title}`.toLowerCase();
  return retrievalTokens(query).reduce((boost, token) => boost + (haystack.includes(token) ? 0.08 : 0), 0);
}

export function isClinicRelated(message: string): boolean {
  const tokens = tokenize(message);
  return tokens.some((token) => DOMAIN_TERMS.has(token));
}

export function retrieveRelevantKnowledge(
  message: string,
  documents: KnowledgeDocument[],
  limit = 6
): RetrievalResult[] {
  const queryTokens = retrievalTokens(message);
  if (queryTokens.length === 0) return [];

  return documents
    .map((document) => ({
      document,
      score: cosine(queryTokens, document.tokens.filter((token) => !RETRIEVAL_STOPWORDS.has(token))) + fieldBoost(message, document)
    }))
    .filter((result) => result.score >= 0.12)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
