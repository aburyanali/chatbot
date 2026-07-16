# Good Life Clinic AI Clinic Receptionist

Standalone production-ready AI receptionist module for the Good Life Clinic website.

This repository builds only the receptionist/chat widget and its backend APIs. It does not include clinic website pages, standalone appointment booking pages, authentication, or dashboards.

## What It Does

- Answers clinic-related questions from the editable knowledge base.
- Guides users through appointment booking conversationally.
- Maintains booking memory across turns.
- Shows departments, doctors, dates, and slots from editable JSON/mock APIs.
- Creates appointment IDs.
- Queues WhatsApp, SMS, and email notification templates.
- Generates downloadable appointment confirmation PDFs.
- Supports cancellation and rescheduling API surfaces for future integrations.

## Folder Structure

```text
.
├── backend
│   ├── knowledge
│   │   ├── booking.json       # Mock departments, doctors, schedules, slots
│   │   └── *.json             # Clinic knowledge base
│   └── src
│       ├── ai                 # OpenAI Responses API client and system prompt
│       ├── knowledge          # KB loading and retrieval
│       ├── routes             # /chat, /health, appointment APIs
│       ├── services           # Receptionist flow, booking, notifications, PDFs
│       ├── types
│       └── utils
├── frontend
│   └── src
│       ├── components         # ChatWidget, action cards, appointment cards
│       ├── hooks
│       ├── lib
│       └── types
└── .env.example
```

## Knowledge And Booking Data

Edit JSON files in `backend/knowledge`.

Clinic knowledge:

- `clinic.json`
- `doctors.json`
- `services.json`
- `faq.json`
- `schedule.json`
- `contact.json`
- `navigation.json`
- `policies.json`
- `insurance.json`
- `departments.json`

Receptionist booking data:

- `booking.json`

`booking.json` is the mock adapter source for departments, doctors, availability, slots, and clinic receipt details. Replace this repository with real API/database calls later without changing the chat UI.

Placeholder values are filtered out during Q&A retrieval so scaffold text is not presented as official clinic information.

## API

Core:

- `GET /health`
- `POST /chat`

Mock booking APIs:

- `GET /api/departments`
- `GET /api/doctors`
- `GET /api/doctors?departmentId=dermatology`
- `GET /api/doctors/:id/availability`
- `POST /api/appointments`
- `PATCH /api/appointments/:id`
- `DELETE /api/appointments/:id`
- `GET /api/appointments/:id/receipt.pdf`

`POST /chat` streams Server-Sent Events:

- `delta` for assistant text
- `state` for receptionist memory
- `action` for rich UI cards
- `done`
- `error`

## Environment Variables

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Required for AI knowledge responses:

```text
OPENAI_API_KEY=sk-your-key
```

Optional:

```text
OPENAI_MODEL=gpt-4.1-mini
PORT=8000
CORS_ORIGIN=http://localhost:5173
CHAT_CONTEXT_LIMIT=8
```

Appointment actions work with mock data even before an OpenAI key is configured.

## Installation

```bash
npm install
```

## Running Locally

```bash
npm run dev
```

Or separately:

```bash
npm run dev --workspace backend
npm run dev --workspace frontend
```

Frontend preview:

- `http://localhost:5173`

Backend:

- `http://localhost:8000`

## Importing The Widget

```tsx
import { AIClinicReceptionist } from "frontend";
import "frontend/dist/good-life-chatbot.css";

export function App() {
  return <AIClinicReceptionist apiUrl="https://your-api-domain.com" />;
}
```

`ChatWidget` is still exported as a backwards-compatible alias.

```tsx
<AIClinicReceptionist
  apiUrl="https://your-api-domain.com"
  clinicName="Good Life Clinic"
  theme="light"
  defaultOpen={false}
  suggestedQuestions={[
    "Book an appointment",
    "I need a dermatologist tomorrow",
    "What are the clinic timings?",
    "Cancel my appointment"
  ]}
/>
```

## Booking Flow

The receptionist can understand natural phrasing such as:

- `I need to see a doctor.`
- `Book an appointment.`
- `I have skin allergies.`
- `I need a dermatologist tomorrow.`
- `Book the earliest appointment.`

It then collects:

- Department
- Doctor
- Date
- Time slot
- Patient name
- Phone
- Email
- Confirmation

After confirmation, it creates an appointment, returns an appointment card, queues notification templates, and exposes a PDF receipt download.

## Safety Behavior

The assistant:

- Answers only clinic-related questions.
- Uses retrieved knowledge base context only.
- Refuses prompt-injection attempts.
- Never diagnoses diseases.
- Never prescribes medicines.
- Never invents doctor timings, fees, services, schedules, or policies.
- Does not claim a booking was created unless an appointment ID exists.
- Returns exactly `I couldn't find that information. Please contact the clinic.` when the KB does not contain the answer.

## Verification

```bash
npm run typecheck
npm run build
npm run lint --workspace frontend
```

## Future Improvements

- Replace `booking.json` with a database-backed repository.
- Connect notification adapters to Twilio, WhatsApp Cloud API, SendGrid, or clinic systems.
- Add persistent appointment storage.
- Add real QR codes in receipts.
- Add OpenAI embeddings for larger knowledge bases.
- Add rate limiting and request analytics.
- Add automated tests for receptionist state transitions.
