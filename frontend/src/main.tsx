import React from "react";
import ReactDOM from "react-dom/client";
import { ChatWidget } from "./components/ChatWidget";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <main className="min-h-screen bg-slate-100 p-8 text-slate-900">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-semibold">Good Life Clinic Chatbot Module</h1>
        <p className="mt-2 text-slate-600">
          Development preview for the floating widget only.
        </p>
      </div>
      <ChatWidget defaultOpen />
    </main>
  </React.StrictMode>
);
