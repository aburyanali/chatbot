import { Resend } from "resend";
import type { Appointment } from "../types/receptionist.js";
import { generateReceiptHtml } from "./receiptService.js";

export interface NotificationResult {
  channel: "email";
  recipient: "clinic" | "patient";
  status: "sent" | "failed" | "skipped";
  error?: string;
}

function isValidEmail(email?: string): boolean {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export async function notifyAppointmentBooked(appointment: Appointment): Promise<NotificationResult[]> {
  const results: NotificationResult[] = [];
  const clinicEmail = "aburyanali22@gmail.com";
  const patientEmail = appointment.patient.email;

  console.log("===== Appointment Notification =====");
  console.log("Appointment booked");
  console.log(`Clinic Email: ${clinicEmail}`);
  console.log(`Patient Email: ${patientEmail || "<none>"}`);
  console.log("Generating receipt...");
  const receiptHtml = generateReceiptHtml(appointment);

  const apiKey = process.env.RESEND_API_KEY;
  const resend = new Resend(apiKey);

  // ──────────────────────────────
  // EMAIL 1: Clinic Email Request
  // ──────────────────────────────
  console.log("Sending clinic email...");
  try {
    const { error } = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: clinicEmail,
      subject: `New Appointment Booked - ${appointment.patient.name}`,
      html: receiptHtml
    });

    if (error) {
      console.log(`Clinic email failed:\n[Booking ID: ${appointment.id}] ${error.message}`);
      results.push({ channel: "email", recipient: "clinic", status: "failed", error: error.message });
    } else {
      console.log("Clinic email sent successfully.");
      results.push({ channel: "email", recipient: "clinic", status: "sent" });
    }
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.log(`Clinic email failed:\n[Booking ID: ${appointment.id}] ${errorMessage}`);
    results.push({ channel: "email", recipient: "clinic", status: "failed", error: errorMessage });
  }

  // ──────────────────────────────
  // EMAIL 2: Patient Email Request
  // ──────────────────────────────
  if (!isValidEmail(patientEmail)) {
    console.log(`Patient email missing or invalid. [Booking ID: ${appointment.id}]`);
    results.push({ channel: "email", recipient: "patient", status: "skipped", error: "Invalid email" });
  } else {
    console.log("Sending patient email...");
    try {
      const { error } = await resend.emails.send({
        from: "onboarding@resend.dev",
        to: patientEmail.trim(),
        subject: "Your Appointment Confirmation - Good Life Clinic",
        html: receiptHtml
      });

      if (error) {
        console.log(`Patient email failed:\n[Booking ID: ${appointment.id}] ${error.message}`);
        results.push({ channel: "email", recipient: "patient", status: "failed", error: error.message });
      } else {
        console.log("Patient email sent successfully.");
        results.push({ channel: "email", recipient: "patient", status: "sent" });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.log(`Patient email failed:\n[Booking ID: ${appointment.id}] ${errorMessage}`);
      results.push({ channel: "email", recipient: "patient", status: "failed", error: errorMessage });
    }
  }

  console.log("===== Done =====");
  return results;
}
