import { MessageCircle, X } from "lucide-react";
import { useState } from "react";
import clsx from "clsx";
import type { ChatWidgetProps } from "../types/chat";
import { ChatWindow } from "./ChatWindow";

const defaultSuggestedQuestions = [
  "Book an appointment",
  "I need a dermatologist tomorrow",
  "What are the clinic timings?",
  "Cancel my appointment"
];

export function ChatWidget({
  apiUrl = "http://localhost:8000",
  defaultOpen = false,
  theme = "light",
  clinicName = "Good Life Clinic",
  suggestedQuestions = defaultSuggestedQuestions
}: ChatWidgetProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [activeTheme, setActiveTheme] = useState<"light" | "dark">(theme);

  return (
    <div className={clsx("glc-chatbot-root", activeTheme === "dark" && "dark")}>
      {open && (
        <ChatWindow
          apiUrl={apiUrl}
          clinicName={clinicName}
          theme={activeTheme}
          suggestedQuestions={suggestedQuestions}
          onToggleTheme={() => setActiveTheme((current) => (current === "dark" ? "light" : "dark"))}
          onClose={() => setOpen(false)}
        />
      )}
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="fixed bottom-6 right-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-clinic-teal text-white shadow-widget transition hover:scale-105 hover:bg-teal-700 sm:right-6"
        aria-label={open ? "Close Good Life Clinic chat" : "Open Good Life Clinic chat"}
        title={open ? "Close chat" : "Open chat"}
      >
        {open ? <X size={24} /> : <MessageCircle size={25} />}
      </button>
    </div>
  );
}
