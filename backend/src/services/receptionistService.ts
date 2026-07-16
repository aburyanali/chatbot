import type { ActionPayload, AppointmentDraftSummary, ReceptionistState } from "../types/receptionist.js";
import {
  createAppointment,
  getAvailability,
  getDepartment,
  getDoctor,
  listDepartments,
  listDoctors
} from "./bookingRepository.js";
import { notifyAppointmentBooked } from "./notificationService.js";

interface ReceptionistReply {
  handled: boolean;
  content: string;
  state: ReceptionistState;
  action?: ActionPayload;
}

const bookingIntent = /\b(appointment|book|booking|visit|see a doctor|consult|dermatologist|cardiologist|pediatric|physician|skin|allerg|rash|earliest|tomorrow|today)\b/i;
const cancelIntent = /\b(cancel|delete)\b.*\b(appointment|booking)\b/i;
const rescheduleIntent = /\b(reschedule|change)\b.*\b(appointment|booking)\b/i;

function normalize(value: string) {
  return value.toLowerCase().replace(/dr\.?/g, "doctor").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function parseDate(message: string): string | undefined {
  const normalized = normalize(message);
  const base = new Date("2026-06-29T00:00:00.000Z");
  if (normalized.includes("tomorrow")) {
    const date = new Date(base);
    date.setUTCDate(date.getUTCDate() + 1);
    return date.toISOString().slice(0, 10);
  }
  if (normalized.includes("today")) return base.toISOString().slice(0, 10);
  const iso = message.match(/\b20\d{2}-\d{2}-\d{2}\b/);
  return iso?.[0];
}

function parseEmail(message: string) {
  return message.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
}

function parsePhone(message: string) {
  return message.replace(/\D/g, "").match(/\d{7,15}/)?.[0];
}

function parseTime(message: string, availableTimes: string[]) {
  const normalized = normalize(message);
  if (normalized.includes("earliest")) return availableTimes[0];
  const requestedHour = normalized.match(/\b([1-9]|1[0-2])\s*(am|pm)?\b/);
  return availableTimes.find((time) => {
    const simple = normalize(time).replace(/\s/g, "");
    const compact = normalized.replace(/\s/g, "");
    const [, hour, meridian] = time.match(/\b0?(\d{1,2}):\d{2}\s*(AM|PM)\b/i) ?? [];
    const timeVariants = [simple, simple.replace("00", ""), `${Number(hour)}${meridian?.toLowerCase()}`];
    return (
      timeVariants.some((variant) => compact.includes(variant)) ||
      (!!requestedHour && Number(requestedHour[1]) === Number(hour) && (!requestedHour[2] || requestedHour[2].toLowerCase() === meridian?.toLowerCase()))
    );
  });
}

async function inferDepartment(message: string) {
  const departments = await listDepartments();
  const normalized = normalize(message);
  return departments.find((department) => {
    const name = normalize(department.name);
    return normalized.includes(name) || (department.id === "dermatology" && /\b(skin|allerg|rash|dermatologist)\b/.test(normalized));
  });
}

async function inferDoctor(message: string, departmentId?: string) {
  const doctors = await listDoctors(departmentId);
  const normalized = normalize(message);
  return doctors.find((doctor) => {
    const full = normalize(doctor.name);
    const last = full.split(" ").at(-1);
    return normalized.includes(full) || (!!last && normalized.includes(last));
  });
}

function isConfirmation(message: string) {
  return /\b(yes|confirm|book it|go ahead|sure|ok|okay)\b/i.test(message);
}

function summaryText(summary: AppointmentDraftSummary) {
  return [
    "Please confirm the appointment details:",
    `Patient: ${summary.patient.name}`,
    `Doctor: ${summary.doctor?.name}`,
    `Department: ${summary.department?.name}`,
    `Date: ${summary.date}`,
    `Time: ${summary.time}`,
    `Location: ${summary.location}`
  ].join("\n");
}

export async function handleReceptionistTurn(
  message: string,
  previousState?: ReceptionistState
): Promise<ReceptionistReply> {
  const current: ReceptionistState = previousState?.stage ? previousState : { stage: "idle" };

  if (cancelIntent.test(message)) {
    return {
      handled: true,
      content: "I can help cancel an appointment. Please share your Appointment ID.",
      state: { stage: "idle", intent: "cancel" }
    };
  }

  if (rescheduleIntent.test(message)) {
    return {
      handled: true,
      content: "I can help reschedule an appointment. Please share your Appointment ID and preferred date or time.",
      state: { stage: "idle", intent: "reschedule" }
    };
  }

  if (current.stage === "idle" && !bookingIntent.test(message)) {
    return { handled: false, content: "", state: current };
  }

  const state: ReceptionistState = {
    stage: current.stage === "idle" ? "selecting_department" : current.stage,
    intent: "booking",
    departmentId: current.departmentId,
    doctorId: current.doctorId,
    date: current.date,
    time: current.time,
    patient: { ...current.patient },
    appointmentId: current.appointmentId
  };

  // Explicit processing based on active patient collection stage
  if (state.stage === "collecting_name") {
    if (message.trim().length > 0 && !bookingIntent.test(message)) {
      state.patient = state.patient ?? {};
      state.patient.name = message.trim();
      state.stage = "collecting_phone";
    }
  } else if (state.stage === "collecting_phone") {
    if (message.trim().length > 0) {
      state.patient = state.patient ?? {};
      const parsed = parsePhone(message);
      const digits = message.replace(/\D/g, "");
      state.patient.phone = parsed || (digits.length >= 7 ? digits : message.trim());
      state.stage = "collecting_email";
    }
  } else if (state.stage === "collecting_email") {
    if (message.trim().length > 0) {
      state.patient = state.patient ?? {};
      const parsed = parseEmail(message);
      state.patient.email = parsed || message.trim();
      state.stage = "confirming";
    }
  }

  const inferredDepartment = await inferDepartment(message);
  if (inferredDepartment) state.departmentId = inferredDepartment.id;
  const inferredDoctor = await inferDoctor(message, state.departmentId);
  if (inferredDoctor) {
    state.doctorId = inferredDoctor.id;
    state.departmentId = inferredDoctor.departmentId;
  }
  state.date = parseDate(message) ?? state.date;

  // 1. Department Selection
  if (!state.departmentId) {
    const departments = await listDepartments();
    return {
      handled: true,
      content: "Certainly. Which department are you looking for?",
      state: { ...state, stage: "selecting_department" },
      action: { type: "departments", departments }
    };
  }

  // 2. Doctor Selection
  if (!state.doctorId) {
    const doctors = await listDoctors(state.departmentId);
    return {
      handled: true,
      content: "Here are the available doctors for that department.",
      state: { ...state, stage: "selecting_doctor" },
      action: { type: "doctors", doctors }
    };
  }

  // 3. Date Selection
  const availability = await getAvailability(state.doctorId);
  if (!state.date) {
    return {
      handled: true,
      content: "Which date would you prefer?",
      state: { ...state, stage: "selecting_date" },
      action: { type: "dates", dates: availability.map((item) => item.date) }
    };
  }

  // 4. Time Slot Selection
  const dayAvailability = availability.find((item) => item.date === state.date) ?? availability[0];
  const availableTimes = dayAvailability?.slots.filter((slot) => slot.available).map((slot) => slot.time) ?? [];
  const requestedTime = parseTime(message, availableTimes);
  if (requestedTime) state.time = requestedTime;

  if (!state.time) {
    return {
      handled: true,
      content: "Checking availability... Here are the available slots.",
      state: { ...state, date: dayAvailability?.date, stage: "selecting_slot" },
      action: { type: "slots", date: dayAvailability?.date ?? state.date, slots: dayAvailability?.slots ?? [] }
    };
  }

  // 5. Collect Patient Credentials AFTER slot selection is finalized
  const patient = state.patient ?? {};
  state.patient = patient;

  if (!patient.name) {
    return {
      handled: true,
      content: "Perfect. May I have the patient's full name?",
      state: { ...state, stage: "collecting_name" }
    };
  }

  if (!patient.phone) {
    return {
      handled: true,
      content: "Thank you. Please share the phone number.",
      state: { ...state, stage: "collecting_phone" }
    };
  }

  if (!patient.email) {
    return {
      handled: true,
      content: "And the email address?",
      state: { ...state, stage: "collecting_email" }
    };
  }

  const [department, doctor] = await Promise.all([getDepartment(state.departmentId), getDoctor(state.doctorId)]);
  if (!department || !doctor || !state.date || !state.time || !patient.name || !patient.phone || !patient.email) {
    return {
      handled: true,
      content: "I couldn't complete the booking with the current details. Please choose the department, doctor, date, and time again.",
      state: { stage: "selecting_department", intent: "booking" }
    };
  }

  const summary: AppointmentDraftSummary = {
    patient,
    department,
    doctor,
    date: state.date,
    time: state.time,
    location: doctor.location
  };

  if (state.stage !== "confirming" || !isConfirmation(message)) {
    return {
      handled: true,
      content: `${summaryText(summary)}\n\nPlease confirm to book this appointment.`,
      state: { ...state, stage: "confirming" },
      action: { type: "confirm", summary }
    };
  }

  const appointment = await createAppointment({
    patient: { name: patient.name, phone: patient.phone, email: patient.email },
    department,
    doctor,
    date: state.date,
    time: state.time
  });
  await notifyAppointmentBooked(appointment);

  return {
    handled: true,
    content: "Appointment booked successfully. A confirmation has been sent via email.",
    state: { stage: "booked", intent: "booking", appointmentId: appointment.id },
    action: { type: "appointment", appointment, receiptUrl: `/api/appointments/${appointment.id}/receipt.pdf` }
  };
}
