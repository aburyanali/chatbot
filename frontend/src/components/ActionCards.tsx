import { CalendarDays, CheckCircle2, Clock, Download, MapPin, Stethoscope, UserRound } from "lucide-react";
import type { ChatAction } from "../types/chat";

interface ActionCardsProps {
  action: ChatAction;
  apiUrl: string;
  onSelect: (value: string) => void;
}

function absoluteUrl(apiUrl: string, path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${apiUrl.replace(/\/$/, "")}${path}`;
}

export function ActionCards({ action, apiUrl, onSelect }: ActionCardsProps) {
  if (action.type === "departments") {
    return (
      <div className="mt-3 grid gap-2">
        {action.departments.map((department) => (
          <button
            key={department.id}
            type="button"
            onClick={() => onSelect(department.name)}
            className="rounded-xl border border-teal-100 bg-teal-50 p-3 text-left transition hover:border-clinic-teal hover:bg-teal-100 dark:border-slate-700 dark:bg-slate-900"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-clinic-teal dark:text-teal-200">
              <Stethoscope size={16} /> {department.name}
            </span>
            <span className="mt-1 block text-xs text-slate-600 dark:text-slate-300">{department.description}</span>
          </button>
        ))}
      </div>
    );
  }

  if (action.type === "doctors") {
    return (
      <div className="mt-3 grid gap-2">
        {action.doctors.map((doctor) => (
          <button
            key={doctor.id}
            type="button"
            onClick={() => onSelect(doctor.name)}
            className="rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-clinic-teal dark:border-slate-700 dark:bg-slate-900"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
              <UserRound size={16} /> {doctor.name}
            </span>
            <span className="mt-1 block text-xs text-slate-600 dark:text-slate-300">
              {doctor.specialization} • {doctor.experience}
            </span>
            <span className="mt-2 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <MapPin size={13} /> {doctor.location}
            </span>
          </button>
        ))}
      </div>
    );
  }

  if (action.type === "dates") {
    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {action.dates.map((date) => (
          <button
            key={date}
            type="button"
            onClick={() => onSelect(date)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-clinic-teal hover:text-clinic-teal dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <CalendarDays className="mr-1 inline" size={14} />
            {date}
          </button>
        ))}
      </div>
    );
  }

  if (action.type === "slots") {
    return (
      <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <CalendarDays size={14} /> {action.date}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {action.slots.map((slot) => (
            <button
              key={slot.time}
              type="button"
              disabled={!slot.available}
              onClick={() => onSelect(slot.time)}
              className="rounded-lg border px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-800 enabled:border-teal-200 enabled:bg-teal-50 enabled:text-clinic-teal enabled:hover:bg-teal-100"
            >
              <Clock className="mr-1 inline" size={14} />
              {slot.available ? "✓" : "×"} {slot.time}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (action.type === "confirm") {
    const summary = action.summary;
    return (
      <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm dark:border-teal-900 dark:bg-slate-900">
        <p className="font-semibold text-clinic-teal dark:text-teal-200">Appointment summary</p>
        <dl className="mt-2 space-y-1 text-slate-700 dark:text-slate-200">
          <div>Patient: {summary.patient.name}</div>
          <div>Doctor: {summary.doctor?.name}</div>
          <div>Department: {summary.department?.name}</div>
          <div>Date: {summary.date}</div>
          <div>Time: {summary.time}</div>
        </dl>
        <button
          type="button"
          onClick={() => onSelect("Confirm appointment")}
          className="mt-3 w-full rounded-lg bg-clinic-teal px-3 py-2 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Confirm Appointment
        </button>
      </div>
    );
  }

  if (action.type === "appointment") {
    const appointment = action.appointment;
    const fields = [
      { label: "Patient Name", value: appointment.patient.name },
      { label: "Patient Email", value: appointment.patient.email },
      { label: "Doctor", value: appointment.doctor.name },
      { label: "Department", value: appointment.department.name },
      { label: "Date", value: appointment.date },
      { label: "Time", value: appointment.time },
      { label: "Location", value: appointment.location },
      { label: "Status", value: appointment.status },
    ];

    const standardKeys = new Set(["id", "patient", "department", "doctor", "date", "time", "location", "status", "createdAt"]);
    for (const [key, value] of Object.entries(appointment)) {
      if (!standardKeys.has(key) && value !== undefined && value !== null) {
        const formattedLabel = key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
        const formattedValue = typeof value === "object" ? JSON.stringify(value) : String(value);
        fields.push({ label: formattedLabel, value: formattedValue });
      }
    }

    return (
      <div className="mt-3 overflow-hidden rounded-xl border border-emerald-200 bg-white shadow-sm dark:border-emerald-900 dark:bg-slate-900">
        <div className="bg-emerald-50 px-3 py-2 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200">
          <CheckCircle2 className="mr-1 inline" size={16} />
          Appointment Booked Successfully
        </div>
        <div className="space-y-1 px-3 py-3 text-sm text-slate-700 dark:text-slate-200">
          <div className="font-semibold text-slate-900 dark:text-white">{appointment.id}</div>
          {fields.map((field) => (
            <div key={field.label}>
              {field.label}: {field.value}
            </div>
          ))}
        </div>
        <a
          href={absoluteUrl(apiUrl, action.receiptUrl)}
          className="mx-3 mb-3 flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-clinic-teal hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          <Download size={15} />
          Download PDF Receipt
        </a>
      </div>
    );
  }

  return null;
}
