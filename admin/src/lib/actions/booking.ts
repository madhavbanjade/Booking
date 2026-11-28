"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";


import { AppointmentStatus, PaymentStatus } from "@/src/utils/types";


export type ActionResult = { success: true } | { success: false; error: string };

const STATUSES: AppointmentStatus[] = ["pending", "approved", "rejected", "completed"];
const PAYMENTS: PaymentStatus[] = ["unpaid", "paid"];

async function authHeaders() {
  return { Cookie: (await cookies()).toString() };
}

async function patchAppointment<T>(id: number, path: "status" | "payment", data: T): Promise<ActionResult> {
  const apiUrl = (process.env.API_URL ?? "http://localhost:8000").replace(/\/$/, "");
  try {
    const response = await fetch(`${apiUrl}/admin/appointments/${id}/${path}`, {
      method: "PATCH",
      headers: { ...await authHeaders(), "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
      cache: "no-store",
    });
    if (response.ok) return { success: true };

    const body = await response.text();
    try {
      const parsed = JSON.parse(body) as { detail?: unknown; message?: unknown; error?: unknown };
      const detail = parsed.detail ?? parsed.message ?? parsed.error;
      if (typeof detail === "string") return { success: false, error: detail };
      if (Array.isArray(detail)) {
        return { success: false, error: detail.map((item) => typeof item === "object" && item && "msg" in item ? String(item.msg) : String(item)).join(", ") };
      }
    } catch {
      // Use the response body below when the API does not return JSON.
    }
    return { success: false, error: body || `Request failed (${response.status})` };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Could not connect to the booking service" };
  }
}

export async function updateBookingStatus(id: number, status: AppointmentStatus, adminNote?: string): Promise<ActionResult> {
  if (!Number.isInteger(id) || !STATUSES.includes(status) || (adminNote?.length ?? 0) > 2000) return { success: false, error: "Invalid request" };

  const result = await patchAppointment(id, "status", {
    status,
    ...(adminNote !== undefined ? { admin_note: adminNote.trim() || null } : {}),
  });
  if (!result.success) return result;

  revalidatePath("/bookings", "page");
  revalidatePath(`/bookings/${id}`, "page");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateBookingPayment(id: number, payment: PaymentStatus): Promise<ActionResult> {
  if (!Number.isInteger(id) || !PAYMENTS.includes(payment)) return { success: false, error: "Invalid request" };

  const result = await patchAppointment(id, "payment", { payment_status: payment });
  if (!result.success) return result;

  revalidatePath("/bookings", "page");
  revalidatePath(`/bookings/${id}`, "page");
  return { success: true };
}

