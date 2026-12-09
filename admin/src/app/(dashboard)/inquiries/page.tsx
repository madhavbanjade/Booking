"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { PageLoader } from "@/src/components/layout/page-loader";
import { ChevronLeft, ChevronRight, Mail } from "lucide-react";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { fetchAPI } from "@/src/utils/apiService";

type Inquiry = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  is_resolved: boolean;
  created_at: string;
};

type InquiryPage = { items: Inquiry[]; page: number; page_size: number; total: number };

async function getInquiries(page: number): Promise<InquiryPage> {
  const result = await fetchAPI<InquiryPage>({ endPoint: "admin/website-inquiries?page=" + page });
  if (!result.success || !result.data) throw new Error(result.error || "Could not load inquiries.");
  return result.data;
}

export default function WebsiteInquiriesPage() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const inquiries = useQuery({ queryKey: ["website-inquiries", page], queryFn: () => getInquiries(page) });
  const resolve = useMutation({
    mutationFn: async (inquiry: Inquiry) => {
      const result = await fetchAPI<Inquiry>({
        endPoint: "admin/website-inquiries/" + inquiry.id,
        method: "PATCH",
        data: { is_resolved: !inquiry.is_resolved },
      });
      if (!result.success || !result.data) throw new Error(result.error || "Could not update this inquiry.");
    },
    onSuccess: () => {
      window.dispatchEvent(new Event("inquiry-updated")); // header mailbox count
      return queryClient.invalidateQueries({ queryKey: ["website-inquiries"] });
    },
  });
  const totalPages = inquiries.data ? Math.max(1, Math.ceil(inquiries.data.total / inquiries.data.page_size)) : 1;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Inquiries</h1>
        <p className="mt-1 text-sm text-muted-foreground">Messages submitted on the public contact page.</p>
      </div>
      {inquiries.isPending && <PageLoader label="Loading messages…" compact />}
      {inquiries.isError && (
        <div className="rounded-lg border p-4" role="alert">
          <p className="text-destructive">{inquiries.error.message}</p>
          <Button className="mt-2" variant="outline" onClick={() => void inquiries.refetch()}>Try again</Button>
        </div>
      )}
      {resolve.isError && <p role="alert" className="text-destructive">{resolve.error.message}</p>}
      {inquiries.data && (
        <>
          {inquiries.data.items.length === 0 && <p className="rounded-lg border p-4 text-muted-foreground">No inquiries yet.</p>}
          <div className="grid gap-4">
            {inquiries.data.items.map((inquiry) => (
              <article className="space-y-4 rounded-xl border bg-card p-4 sm:p-5" key={inquiry.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-lg font-semibold">{inquiry.name}</h2>
                    <div className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                      <a href={"mailto:" + inquiry.email} className="break-all underline-offset-4 hover:underline">{inquiry.email}</a>
                      {inquiry.phone && <span>{inquiry.phone}</span>}
                      <time dateTime={inquiry.created_at}>{new Date(inquiry.created_at).toLocaleDateString()}</time>
                    </div>
                  </div>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{inquiry.is_resolved ? "Resolved" : "Open"}</span>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{inquiry.message}</p>
                <div className="flex flex-wrap gap-2">
                  <a href={"mailto:" + inquiry.email} className="inline-flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium hover:bg-muted">
                    <Mail size={15} aria-hidden /> Reply by email
                  </a>
                  <Button type="button" variant="outline" disabled={resolve.isPending} onClick={() => resolve.mutate(inquiry)}>
                    {inquiry.is_resolved ? "Reopen inquiry" : "Mark resolved"}
                  </Button>
                </div>
              </article>
            ))}
          </div>
          {totalPages > 1 && (
            <nav aria-label="Inquiry pages" className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <Button aria-label="Previous page" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></Button>
                <Button aria-label="Next page" variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}><ChevronRight size={16} /></Button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
