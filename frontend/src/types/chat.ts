export type ChatRole = "user" | "assistant";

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

export interface ReceptionistState {
  stage: ReceptionistStage;
  intent?: "booking" | "cancel" | "reschedule";
  departmentId?: string;
  doctorId?: string;
  date?: string;
  time?: string;
  appointmentId?: string;
  patient?: {
    name?: string;
    phone?: string;
    email?: string;
  };
}

export interface DepartmentCard {
  id: string;
  name: string;
  description: string;
}

export interface DoctorCard {
  id: string;
  name: string;
  departmentId: string;
  specialization: string;
  experience: string;
  location: string;
}

export interface SlotCard {
  time: string;
  available: boolean;
}

export interface AppointmentCard {
  id: string;
  patient: {
    name: string;
    phone: string;
    email: string;
  };
  department: DepartmentCard;
  doctor: DoctorCard;
  date: string;
  time: string;
  location: string;
  status: "confirmed" | "cancelled" | "rescheduled";
  createdAt: string;
}

export type ChatAction =
  | { type: "departments"; departments: DepartmentCard[] }
  | { type: "doctors"; doctors: DoctorCard[] }
  | { type: "dates"; dates: string[] }
  | { type: "slots"; slots: SlotCard[]; date: string }
  | {
      type: "confirm";
      summary: {
        patient: { name?: string; phone?: string; email?: string };
        department?: DepartmentCard;
        doctor?: DoctorCard;
        date?: string;
        time?: string;
        location?: string;
      };
    }
  | { type: "appointment"; appointment: AppointmentCard; receiptUrl: string };

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  status?: "streaming" | "sent" | "error";
  createdAt: string;
  action?: ChatAction;
}

export interface ChatWidgetProps {
  apiUrl?: string;
  defaultOpen?: boolean;
  theme?: "light" | "dark";
  clinicName?: string;
  suggestedQuestions?: string[];
}
