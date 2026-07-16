export type ReceptionistStage =
  | "idle"
  | "selecting_department"
  | "selecting_doctor"
  | "selecting_date"
  | "selecting_slot"
  | "collecting_name"
  | "collecting_phone"
  | "collecting_email"
  | "confirming"
  | "booked";

export interface Department {
  id: string;
  name: string;
  description: string;
}

export interface Doctor {
  id: string;
  name: string;
  departmentId: string;
  specialization: string;
  experience: string;
  location: string;
}

export interface Slot {
  time: string;
  available: boolean;
}

export interface Availability {
  doctorId: string;
  date: string;
  slots: Slot[];
}

export interface PatientDetails {
  name?: string;
  phone?: string;
  email?: string;
}

export interface Appointment {
  id: string;
  patient: Required<PatientDetails>;
  department: Department;
  doctor: Doctor;
  date: string;
  time: string;
  location: string;
  status: "confirmed" | "cancelled" | "rescheduled";
  createdAt: string;
}

export interface ReceptionistState {
  stage: ReceptionistStage;
  intent?: "booking" | "cancel" | "reschedule";
  departmentId?: string;
  doctorId?: string;
  date?: string;
  time?: string;
  patient?: PatientDetails;
  appointmentId?: string;
}

export type ActionPayload =
  | { type: "departments"; departments: Department[] }
  | { type: "doctors"; doctors: Doctor[] }
  | { type: "dates"; dates: string[] }
  | { type: "slots"; slots: Slot[]; date: string }
  | { type: "confirm"; summary: AppointmentDraftSummary }
  | { type: "appointment"; appointment: Appointment; receiptUrl: string }
  | { type: "service_cards"; services: Array<{ name: string; description: string }> };

export interface AppointmentDraftSummary {
  patient: PatientDetails;
  department?: Department;
  doctor?: Doctor;
  date?: string;
  time?: string;
  location?: string;
}
