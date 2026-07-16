import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { KnowledgeDocument } from "../types/chat.js";
import { isMeaningfulValue, tokenize } from "../utils/text.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const knowledgeDir = path.resolve(__dirname, "../../knowledge");
const KNOWLEDGE_FILES = [
  "clinic.json",
  "doctors.json",
  "services.json",
  "faq.json",
  "schedule.json",
  "contact.json",
  "navigation.json",
  "policies.json",
  "insurance.json",
  "departments.json",
  "booking.json"
];

function flatten(value: unknown, file: string, currentPath: string[] = []): KnowledgeDocument[] {
  if (!isMeaningfulValue(value)) return [];

  if (Array.isArray(value)) {
    return value.flatMap((item, index) => flatten(item, file, [...currentPath, String(index)]));
  }

  if (typeof value === "object" && value !== null) {
    const record = value as Record<string, unknown>;
    const primitivePairs = Object.entries(record).filter(([, item]) => {
      return typeof item !== "object" || item === null;
    });
    const nestedPairs = Object.entries(record).filter(([, item]) => {
      return typeof item === "object" && item !== null;
    });

    const ownText = primitivePairs
      .filter(([, item]) => isMeaningfulValue(item))
      .map(([key, item]) => `${key}: ${String(item)}`)
      .join("\n");

    const nestedDocs = nestedPairs.flatMap(([key, item]) => flatten(item, file, [...currentPath, key]));
    if (!ownText) return nestedDocs;

    const title = String(record.name ?? record.title ?? record.question ?? currentPath.at(-1) ?? file);
    const docPath = currentPath.join(".");
    return [
      {
        id: `${file}:${docPath || "root"}`,
        file,
        path: docPath || "root",
        title,
        content: ownText,
        tokens: tokenize(`${title} ${ownText} ${file} ${docPath}`)
      },
      ...nestedDocs
    ];
  }

  const content = String(value);
  if (!isMeaningfulValue(content)) return [];
  const docPath = currentPath.join(".");
  return [
    {
      id: `${file}:${docPath || "root"}`,
      file,
      path: docPath || "root",
      title: currentPath.at(-1) ?? file,
      content,
      tokens: tokenize(`${file} ${docPath} ${content}`)
    }
  ];
}

export async function loadKnowledgeBase(): Promise<KnowledgeDocument[]> {
  const docs = await Promise.all(
    KNOWLEDGE_FILES.map(async (file) => {
      const raw = await fs.readFile(path.join(knowledgeDir, file), "utf8");
      return flatten(JSON.parse(raw), file);
    })
  );

  return docs.flat();
}

export { KNOWLEDGE_FILES };
