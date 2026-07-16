import type { Appointment } from "../types/receptionist.js";

function escapePdfText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export function createAppointmentPdf(appointment: Appointment, clinic: { address: string; phone: string; logoText: string }) {
  const lines = [
    "Good Life Clinic",
    "Appointment Confirmation",
    `Appointment ID: ${appointment.id}`,
    `Patient Name: ${appointment.patient.name}`,
    `Doctor: ${appointment.doctor.name}`,
    `Department: ${appointment.department.name}`,
    `Date: ${appointment.date}`,
    `Time: ${appointment.time}`,
    `Address: ${clinic.address}`,
    `Phone: ${clinic.phone}`,
    `Status: ${appointment.status.toUpperCase()}`,
    "QR Code: [ Placeholder ]"
  ];

  const text = lines
    .map((line, index) => `BT /F1 ${index < 2 ? 18 : 12} Tf 72 ${750 - index * 34} Td (${escapePdfText(line)}) Tj ET`)
    .join("\n");
  const stream = `${text}\n0.8 w 72 720 170 0 l S\n72 110 120 120 re S\nBT /F1 10 Tf 91 166 Td (QR PLACEHOLDER) Tj ET`;

  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    `5 0 obj << /Length ${Buffer.byteLength(stream)} >> stream\n${stream}\nendstream endobj`
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const object of objects) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${object}\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (const offset of offsets.slice(1)) {
    pdf += `${offset.toString().padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, "utf8");
}
