import { notFound, redirect } from "next/navigation";

export default async function BookingDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const id = Number(slug);
  if (!Number.isInteger(id) || id < 1) notFound();
  redirect(`/bookings?detail=${id}`);
}
