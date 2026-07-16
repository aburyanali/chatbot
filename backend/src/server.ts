import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { loadKnowledgeBase } from "./knowledge/knowledgeLoader.js";
import { createChatRouter } from "./routes/chat.js";
import { healthRouter } from "./routes/health.js";
import { appointmentsRouter } from "./routes/appointments.js";

const app = express();
const documents = await loadKnowledgeBase();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"]
  })
);
app.use(express.json({ limit: "32kb" }));
app.use(healthRouter);
app.use(appointmentsRouter);
app.use(createChatRouter(documents));

app.listen(env.PORT, () => {
  console.log(`Good Life Clinic chatbot API listening on http://localhost:${env.PORT}`);
  console.log(`Loaded ${documents.length} knowledge documents.`);
});
