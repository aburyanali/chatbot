import type { Appointment } from "../types/receptionist.js";

export interface ReceiptField {
  label: string;
  value: string;
}

export function getAppointmentReceiptFields(appointment: Appointment): ReceiptField[] {
  const fields: ReceiptField[] = [
    { label: "Booking ID", value: appointment.id },
    { label: "Patient Name", value: appointment.patient.name },
    { label: "Patient Email", value: appointment.patient.email },
    { label: "Doctor", value: appointment.doctor.name },
    { label: "Department", value: appointment.department.name },
    { label: "Date", value: appointment.date },
    { label: "Time", value: appointment.time },
    { label: "Location", value: appointment.location },
    { label: "Status", value: appointment.status }
  ];

  const standardKeys = new Set(["id", "patient", "department", "doctor", "date", "time", "location", "status", "createdAt"]);
  for (const [key, value] of Object.entries(appointment)) {
    if (!standardKeys.has(key) && value !== undefined && value !== null) {
      const formattedLabel = key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
      const formattedValue = typeof value === "object" ? JSON.stringify(value) : String(value);
      fields.push({ label: formattedLabel, value: formattedValue });
    }
  }

  return fields;
}

export function generateReceiptHtml(appointment: Appointment): string {
  const fields = getAppointmentReceiptFields(appointment);
  const fieldRows = fields
    .map((field) => {
      if (field.label === "Booking ID") return "";
      return `<div style="margin-bottom: 6px; font-size: 14px; color: #334155;">
        <span style="color: #475569;">${field.label}:</span> <strong style="color: #0f172a;">${field.value}</strong>
      </div>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Appointment Receipt</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px 12px; color: #334155;">
  <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border: 1px solid #a7f3d0; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
    <div style="background-color: #ecfdf5; padding: 12px 16px; color: #047857; font-weight: 600; font-size: 15px; border-bottom: 1px solid #a7f3d0; display: flex; align-items: center;">
      <span style="margin-right: 6px; font-size: 16px;">✓</span> Appointment Booked Successfully
    </div>
    <div style="padding: 16px; font-size: 14px; line-height: 1.5;">
      <div style="font-weight: 700; font-size: 16px; color: #0f172a; margin-bottom: 12px; font-family: monospace;">${appointment.id}</div>
      ${fieldRows}
    </div>
  </div>
</body>
</html>`;
}
