export interface APIResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  setCookies?: string[]; // NEW: Set-Cookie headers returned by FastAPI
}


export type Role = "customer" | "admin";
export type AppointmentStatus = "pending" | "approved" | "rejected" | "completed";
export type PaymentStatus = "unpaid" | "paid";


export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
  is_email_verified: boolean;
}

export interface Service {
  id: number;
  title: string;
  description: string;
  image_url: string | null;
  is_active: boolean;
}

export interface Appointment {
  id: number;
  service: Service;
  preferred_date: string; // "2026-11-20"
  preferred_time: string; // "10:30:00"
  message: string | null;
  status: AppointmentStatus;
  admin_note: string | null;
  payment_status: PaymentStatus;
  created_at: string;
  user: User;
}


export interface AppointmentPage {
  items: Appointment[];
  total: number;
  page: number;
  page_size: number;
}

export interface AppointmentStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  completed: number;
}


// What the URL (?status=...&page=2) describes. The URL is the single source of truth.
export interface AppointmentFilters {
  status?: AppointmentStatus;
  payment?: PaymentStatus;
  service?: number;
  search?: string;
  page: number;
  pageSize: number;
}

export type CurrentUser = {
  name?: string;
  full_name?: string;
  email: string;
  is_email_verified?: boolean;
};