import { Router } from "express";
import { z } from "zod";
import type { KnowledgeDocument } from "../types/chat.js";
import { createStreamingClinicResponse } from "../ai/openaiResponsesClient.js";
import { isClinicRelated, retrieveRelevantKnowledge } from "../knowledge/retriever.js";
import { containsPromptInjection } from "../services/securityService.js";
import { handleReceptionistTurn } from "../services/receptionistService.js";
import { sanitizeUserInput } from "../utils/text.js";

const FALLBACK = "I couldn't find that information. Please contact the clinic.";

const chatSchema = z.object({
  message: z.string().min(1).max(2000),
  conversation: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000)
      })
    )
    .max(20)
    .optional()
    .default([]),
  receptionistState: z
    .object({
      stage: z
        .enum([
          "idle",
          "selecting_department",
          "selecting_doctor",
          "selecting_date",
          "selecting_slot",
          "collecting_name",
          "collecting_phone",
          "collecting_email",
          "confirming",
          "booked"
        ])
        .default("idle"),
      intent: z.enum(["booking", "cancel", "reschedule"]).optional(),
      departmentId: z.string().optional(),
      doctorId: z.string().optional(),
      date: z.string().optional(),
      time: z.string().optional(),
      appointmentId: z.string().optional(),
      patient: z
        .object({
          name: z.string().optional(),
          phone: z.string().optional(),
          email: z.string().optional()
        })
        .optional()
    })
    .optional()
});

function writeSse(res: import("express").Response, event: string, data: unknown) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

async function pipeOpenAiStream(openAiResponse: Response, res: import("express").Response) {
  const reader = openAiResponse.body?.getReader();
  if (!reader) throw new Error("Missing OpenAI response stream.");

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const rawEvent of events) {
      const dataLine = rawEvent
        .split("\n")
        .find((line) => line.startsWith("data:"));

      if (!dataLine) continue;
      const payload = dataLine.replace(/^data:\s*/, "");
      if (payload === "[DONE]") continue;

      try {
        const parsed = JSON.parse(payload) as { type?: string; delta?: string; error?: { message?: string } };
        if (parsed.type === "response.output_text.delta" && parsed.delta) {
          writeSse(res, "delta", { content: parsed.delta });
        }
        if (parsed.type === "response.failed") {
          throw new Error(parsed.error?.message ?? "OpenAI response failed.");
        }
      } catch (error) {
        if (error instanceof SyntaxError) continue;
        throw error;
      }
    }
  }
}

export function createChatRouter(documents: KnowledgeDocument[]) {
  const router = Router();

  router.post("/chat", async (req, res) => {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid chat request." });
      return;
    }

    const message = sanitizeUserInput(parsed.data.message);

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    try {
      if (containsPromptInjection(message)) {
        writeSse(res, "delta", {
          content: "I can't help with requests that try to override my clinic assistant instructions."
        });
        writeSse(res, "done", { ok: true });
        res.end();
        return;
      }

      const receptionistReply = await handleReceptionistTurn(message, parsed.data.receptionistState);
      if (receptionistReply.handled) {
        writeSse(res, "delta", { content: receptionistReply.content });
        writeSse(res, "state", receptionistReply.state);
        if (receptionistReply.action) writeSse(res, "action", receptionistReply.action);
        writeSse(res, "done", { ok: true });
        res.end();
        return;
      }

      if (!isClinicRelated(message)) {
        writeSse(res, "delta", {
          content: "I can help only with Good Life Clinic questions, such as timings, services, doctors, contact details, policies, and appointments."
        });
        writeSse(res, "done", { ok: true });
        res.end();
        return;
      }

      const results = retrieveRelevantKnowledge(message, documents);
      if (results.length === 0) {
        writeSse(res, "delta", { content: FALLBACK });
        writeSse(res, "done", { ok: true });
        res.end();
        return;
      }

      const openAiResponse = await createStreamingClinicResponse(message, parsed.data.conversation, results);
      await pipeOpenAiStream(openAiResponse, res);
      writeSse(res, "done", { ok: true });
      res.end();
    } catch (error) {
      writeSse(res, "error", {
        message: error instanceof Error ? error.message : "Unable to process chat request."
      });
      res.end();
    }
  });

  return router;
}
