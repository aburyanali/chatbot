import { Router } from "express";
import { z } from "zod";
import {
  createAppointment,
  deleteAppointment,
  getAppointment,
  getAvailability,
  getClinicDetails,
  getDepartment,
  getDoctor,
  listDepartments,
  listDoctors,
  updateAppointment
} from "../services/bookingRepository.js";
import { notifyAppointmentBooked } from "../services/notificationService.js";
import { createAppointmentPdf } from "../services/receiptPdfService.js";

export const appointmentsRouter = Router();

const appointmentSchema = z.object({
  patient: z.object({
    name: z.string().min(2),
    phone: z.string().min(7),
    email: z.string().email()
  }),
  departmentId: z.string(),
  doctorId: z.string(),
  date: z.string(),
  time: z.string()
});

appointmentsRouter.get("/api/departments", async (_req, res) => {
  res.json(await listDepartments());
});

appointmentsRouter.get("/api/doctors", async (req, res) => {
  res.json(await listDoctors(typeof req.query.departmentId === "string" ? req.query.departmentId : undefined));
});

appointmentsRouter.get("/api/doctors/:id/availability", async (req, res) => {
  res.json(await getAvailability(req.params.id));
});

appointmentsRouter.post("/api/appointments", async (req, res) => {
  const parsed = appointmentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid appointment request." });
    return;
  }

  const [department, doctor] = await Promise.all([
    getDepartment(parsed.data.departmentId),
    getDoctor(parsed.data.doctorId)
  ]);
  if (!department || !doctor) {
    res.status(404).json({ error: "Department or doctor not found." });
    return;
  }

  const appointment = await createAppointment({ ...parsed.data, department, doctor });
  const notifications = await notifyAppointmentBooked(appointment);
  res.status(201).json({ appointment, notifications });
});

appointmentsRouter.patch("/api/appointments/:id", async (req, res) => {
  const parsed = z.object({ date: z.string().optional(), time: z.string().optional() }).safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid reschedule request." });
    return;
  }

  const appointment = updateAppointment(req.params.id, { ...parsed.data, status: "rescheduled" });
  if (!appointment) {
    res.status(404).json({ error: "Appointment not found." });
    return;
  }

  res.json({ appointment });
});

appointmentsRouter.delete("/api/appointments/:id", (req, res) => {
  if (!deleteAppointment(req.params.id)) {
    res.status(404).json({ error: "Appointment not found." });
    return;
  }

  res.status(204).end();
});

appointmentsRouter.get("/api/appointments/:id/receipt.pdf", async (req, res) => {
  const appointment = getAppointment(req.params.id);
  if (!appointment) {
    res.status(404).json({ error: "Appointment not found." });
    return;
  }

  const pdf = createAppointmentPdf(appointment, await getClinicDetails());
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${appointment.id}-confirmation.pdf"`);
  res.send(pdf);
});
