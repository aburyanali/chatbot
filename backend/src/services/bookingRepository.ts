import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Appointment, Availability, Department, Doctor, PatientDetails } from "../types/receptionist.js";

interface BookingData {
  departments: Department[];
  doctors: Doctor[];
  availability: Availability[];
  clinic: {
    name: string;
    address: string;
    phone: string;
    logoText: string;
  };
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bookingPath = path.resolve(__dirname, "../../knowledge/booking.json");
const appointments = new Map<string, Appointment>();

let cache: BookingData | null = null;

async function loadBookingData(): Promise<BookingData> {
  if (cache) return cache;
  const raw = await fs.readFile(bookingPath, "utf8");
  cache = JSON.parse(raw) as BookingData;
  return cache;
}

export async function listDepartments(): Promise<Department[]> {
  return (await loadBookingData()).departments;
}

export async function listDoctors(departmentId?: string): Promise<Doctor[]> {
  const doctors = (await loadBookingData()).doctors;
  return departmentId ? doctors.filter((doctor) => doctor.departmentId === departmentId) : doctors;
}

export async function getDoctor(id: string): Promise<Doctor | undefined> {
  return (await listDoctors()).find((doctor) => doctor.id === id);
}

export async function getDepartment(id: string): Promise<Department | undefined> {
  return (await listDepartments()).find((department) => department.id === id);
}

export async function getAvailability(doctorId: string): Promise<Availability[]> {
  return (await loadBookingData()).availability.filter((item) => item.doctorId === doctorId);
}

export async function getClinicDetails() {
  return (await loadBookingData()).clinic;
}

export async function createAppointment(input: {
  patient: Required<PatientDetails>;
  department: Department;
  doctor: Doctor;
  date: string;
  time: string;
}): Promise<Appointment> {
  const appointment: Appointment = {
    id: `GLC-${Date.now().toString(36).toUpperCase()}`,
    patient: input.patient,
    department: input.department,
    doctor: input.doctor,
    date: input.date,
    time: input.time,
    location: input.doctor.location,
    status: "confirmed",
    createdAt: new Date().toISOString()
  };

  appointments.set(appointment.id, appointment);
  return appointment;
}

export function getAppointment(id: string): Appointment | undefined {
  return appointments.get(id);
}

export function updateAppointment(id: string, updates: Partial<Pick<Appointment, "date" | "time" | "status">>) {
  const appointment = appointments.get(id);
  if (!appointment) return undefined;
  const updated = { ...appointment, ...updates };
  appointments.set(id, updated);
  return updated;
}

export function deleteAppointment(id: string): boolean {
  const appointment = appointments.get(id);
  if (!appointment) return false;
  appointments.set(id, { ...appointment, status: "cancelled" });
  return true;
}
