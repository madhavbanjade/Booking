"use client";

import { ChangeEvent, DragEvent, useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, HardHat, ImagePlus, Info, LoaderCircle, Pencil, Plus, RefreshCw, X } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { fetchAPI } from "@/src/utils/apiService";
import { websiteImagePreview } from "@/src/lib/website";
import type { WebsiteService as Service } from "@/src/lib/website";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Textarea } from "@/src/components/ui/textarea";
import { Switch } from "@/src/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/src/components/ui/tabs";
import { Skeleton } from "@/src/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";

type ServiceTab = "all" | "active" | "hidden";
type ServiceForm = {
  title: string;
  description: string;
  is_active: boolean;
  slug: string;
  category: string;
  detail: string;
  featured: boolean;
  featured_order: string;
};
type UploadResponse = { url: string };

const EMPTY_FORM: ServiceForm = {
  title: "", description: "", is_active: true, slug: "", category: "", detail: "", featured: false, featured_order: "",
};
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [tab, setTab] = useState<ServiceTab>("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [form, setForm] = useState<ServiceForm>(EMPTY_FORM);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const loadServices = useCallback(async () => {
    const response = await fetchAPI<Service[]>({ endPoint: "admin/services" });
    if (response.success && response.data) setServices(response.data);
    else setLoadError(response.error || "Could not load services.");
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadServices(); }, 0);
    return () => window.clearTimeout(timer);
  }, [loadServices]);
  useEffect(() => () => {
    if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const visibleServices = services.filter((service) =>
    tab === "all" || (tab === "active" ? service.is_active : !service.is_active),
  );
  const activeCount = services.filter((service) => service.is_active).length;
  const hiddenCount = services.length - activeCount;

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setImageUrl(null);
    setImagePreview(null);
    setFileName("");
    setUploadError(null);
    setDialogOpen(true);
  }

  function openEdit(service: Service) {
    setEditing(service);
    setForm({
      title: service.title,
      description: service.description,
      is_active: service.is_active,
      slug: service.slug ?? "",
      category: service.category ?? "",
      detail: service.detail ?? "",
      featured: service.featured ?? false,
      featured_order: service.featured_order?.toString() ?? "",
    });
    setImageUrl(service.image_url);
    setImagePreview(service.image_url);
    setFileName("");
    setUploadError(null);
    setDialogOpen(true);
  }

  async function handleFile(file?: File) {
    if (!file) return;
    setUploadError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }

    setFileName(file.name);
    setImageUrl(null);
    setImagePreview(URL.createObjectURL(file));
    setUploading(true);
    const data = new FormData();
    data.append("file", file);
    const response = await fetchAPI<UploadResponse, FormData>({
      endPoint: "admin/uploads",
      method: "POST",
      data,
    });
    setUploading(false);
    if (response.success && response.data?.url) {
      setImageUrl(response.data.url);
      toast.success("Image uploaded");
    } else {
      setUploadError(response.error || "Image upload failed. Try another image.");
    }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    void handleFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function onFileDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (uploading) return;
    void handleFile(event.dataTransfer.files[0]);
  }

  function retryLoad() {
    setLoading(true);
    setLoadError(null);
    void loadServices();
  }

  async function saveService(event: ChangeEvent<HTMLFormElement> | React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = form.title.trim();
    const description = form.description.trim();
    if (title.length < 2 || description.length < 10) return;
    if (uploading || (fileName && !imageUrl)) return;

    setSaving(true);
    const payload = {
      title,
      description,
      image_url: imageUrl?.trim() || null,
      is_active: form.is_active,
      slug: form.slug.trim() || null,
      category: form.category.trim() || null,
      detail: form.detail.trim() || null,
      featured: form.featured,
      featured_order: form.featured_order === "" ? null : Number(form.featured_order),
    };
    const response = editing
      ? await fetchAPI<Service>({ endPoint: `admin/services/${editing.id}`, method: "PATCH", data: payload })
      : await fetchAPI<Service>({ endPoint: "admin/services", method: "POST", data: payload });
    setSaving(false);

    if (!response.success || !response.data) {
      toast.error(response.error || "Could not save service.");
      return;
    }
    setServices((current) => editing
      ? current.map((service) => service.id === response.data!.id ? response.data! : service)
      : [response.data!, ...current],
    );
    setDialogOpen(false);
    toast.success(editing ? "Service updated" : "Service created");
  }

  async function toggleVisibility(service: Service, checked: boolean) {
    setTogglingId(service.id);
    const response = await fetchAPI<Service>({
      endPoint: `admin/services/${service.id}`,
      method: "PATCH",
      data: { is_active: checked },
    });
    setTogglingId(null);
    if (!response.success || !response.data) {
      toast.error(response.error || "Could not update service visibility.");
      return;
    }
    setServices((current) => current.map((item) => item.id === service.id ? response.data! : item));
    toast.success(checked ? "Service is visible on your website" : "Service hidden from your website");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Services</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage the services customers can request on your website.</p>
        </div>
        <Button onClick={openCreate} className="h-10 gap-2 bg-orange-500 text-slate-950 hover:bg-orange-600">
          <Plus className="size-4" />Add service
        </Button>
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as ServiceTab)}>
        <TabsList variant="line" className="h-10 w-full justify-start gap-6 rounded-none border-b bg-transparent p-0">
          {(["all", "active", "hidden"] as const).map((value) => (
            <TabsTrigger key={value} value={value} className="h-10 flex-none rounded-none px-0 capitalize after:bottom-0 after:h-0.5 data-active:text-primary">
              {value}{" "}{value === "active" ? <span className="ml-1 text-xs text-muted-foreground">{activeCount}</span> : value === "hidden" ? <span className="ml-1 text-xs text-muted-foreground">{hiddenCount}</span> : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm text-blue-900">
        <Info className="size-4 shrink-0" />
        <p>Services are hidden, not deleted, so past bookings keep their history.</p>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => <ServiceCardSkeleton key={index} />)}
        </div>
      ) : loadError ? (
        <div className="flex min-h-80 flex-col items-center justify-center rounded-lg border bg-card px-6 text-center">
          <span className="mb-4 flex size-14 items-center justify-center rounded-full bg-red-50 text-red-700"><AlertTriangle className="size-6" /></span>
          <h2 className="text-lg font-semibold">Couldn’t load services</h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">{loadError}</p>
          <Button variant="outline" className="mt-4 gap-2" onClick={retryLoad}><RefreshCw className="size-4" />Try again</Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3">
          {visibleServices.map((service) => (
            <article key={service.id} className="overflow-hidden rounded-lg border bg-card shadow-sm transition-shadow hover:shadow-md">
              <div className="relative h-40 overflow-hidden bg-slate-100">
                {service.image_url ? (
                  // Service images are supplied by the admin upload endpoint.
                  <Image src={websiteImagePreview(service.image_url) ?? service.image_url} alt={service.title} fill unoptimized sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover" />
                ) : (
                  <div className="flex size-full items-center justify-center text-slate-400"><HardHat className="size-10" /></div>
                )}
                {!service.is_active && <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-medium text-slate-700 shadow">●&nbsp; Hidden</span>}
              </div>
              <div className="min-h-28 px-4 py-4">
                <h2 className="font-semibold">{service.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">{service.description}</p>
              </div>
              <div className="flex min-h-[64px] items-center justify-between gap-2 border-t px-4 py-3">
                <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
                  <Switch checked={service.is_active} disabled={togglingId === service.id} onCheckedChange={(checked) => void toggleVisibility(service, checked)} aria-label={`${service.is_active ? "Hide" : "Show"} ${service.title} on website`} />
                  <span>{service.is_active ? "Visible on website" : "Hidden on website"}</span>
                </label>
                <Button variant="outline" size="sm" className="gap-2" onClick={() => openEdit(service)}><Pencil className="size-4" />Edit</Button>
              </div>
            </article>
          ))}

          {tab === "all" && <button type="button" onClick={openCreate} className="flex min-h-[340px] flex-col items-center justify-center rounded-lg border border-dashed bg-slate-50 text-slate-400 transition-colors hover:border-primary/50 hover:bg-muted">
            <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-white"><HardHat className="size-7" /></span>
            <span className="text-sm font-medium">Add another service</span>
          </button>}

          {visibleServices.length === 0 && tab !== "all" && <div className="col-span-full flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed text-center">
            <HardHat className="mb-3 size-8 text-slate-400" />
            <h2 className="font-semibold">No {tab} services</h2>
            <p className="mt-1 text-sm text-muted-foreground">Services you {tab === "active" ? "make visible" : "hide"} will appear here.</p>
          </div>}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!saving && !uploading) setDialogOpen(open); }}>
        <DialogContent className="flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-xl flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
          <DialogHeader className="shrink-0 border-b px-6 py-4 pr-14 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-orange-600">{editing ? "Edit service" : "New service"}</p>
            <DialogTitle className="text-xl">{editing ? editing.title : "Add service"}</DialogTitle>
            <DialogDescription className="sr-only">Add or edit a service customers can request.</DialogDescription>
          </DialogHeader>

          <form onSubmit={saveService} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-4">
              <div className="space-y-2">
                <label htmlFor="service-title" className="text-sm font-medium">Title <span className="text-destructive">*</span></label>
                <Input id="service-title" required minLength={2} maxLength={150} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Roof Repair" className="h-11" />
              </div>

              <div className="space-y-2">
                <label htmlFor="service-description" className="text-sm font-medium">Description <span className="text-destructive">*</span></label>
                <Textarea id="service-description" required minLength={10} maxLength={500} rows={4} value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Describe what is included in this service..." className="min-h-24" />
                <div className="flex justify-between text-xs text-muted-foreground"><span>Minimum 10 characters</span><span>{form.description.length} / 500</span></div>
              </div>

              <fieldset className="space-y-3 rounded-lg border p-4">
                <legend className="px-1 text-sm font-semibold">Website presentation</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm font-medium">
                    URL slug
                    <Input pattern="[a-z][a-z0-9]*(?:-[a-z0-9]+)*" maxLength={150} placeholder="roof-repair" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} />
                  </label>
                  <label className="grid gap-1.5 text-sm font-medium">
                    Category
                    <Input maxLength={80} placeholder="Roofing" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
                  </label>
                </div>
                <label className="grid gap-1.5 text-sm font-medium">
                  Service detail
                  <Textarea maxLength={4000} rows={3} value={form.detail} onChange={(event) => setForm({ ...form, detail: event.target.value })} />
                </label>
                <div className="flex flex-wrap items-end gap-4">
                  <div className="flex items-center gap-2 py-1">
                    <Switch id="service-featured" checked={form.featured} onCheckedChange={(checked) => setForm({ ...form, featured: checked })} />
                    <label htmlFor="service-featured" className="text-sm font-medium">Feature on home</label>
                  </div>
                  <label className="grid gap-1.5 text-sm font-medium">
                    Homepage order
                    <Input type="number" min={0} max={9999} className="w-32" value={form.featured_order} onChange={(event) => setForm({ ...form, featured_order: event.target.value })} />
                  </label>
                </div>
              </fieldset>

              <div className="space-y-2">
                <label htmlFor="service-image-url" className="text-sm font-medium">Service image URL or path</label>
                <Input id="service-image-url" maxLength={500} placeholder="/images/roof-repair.webp" disabled={uploading}
                  value={imageUrl ?? ""}
                  onChange={(event) => {
                    setImageUrl(event.target.value);
                    setImagePreview(event.target.value);
                    setFileName("");
                    setUploadError(null);
                  }}
                />
                <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFileChange} />
                <div onDragOver={(event) => event.preventDefault()} onDrop={onFileDrop} onClick={() => { if (!uploading) fileInput.current?.click(); }} className={`group relative flex min-h-44 flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center transition-colors hover:border-primary/50 hover:bg-muted ${uploading ? "cursor-wait opacity-70" : "cursor-pointer"}`}>
                  {websiteImagePreview(imagePreview) && <Image src={websiteImagePreview(imagePreview)!} alt="Service preview" fill unoptimized sizes="560px" className="object-cover opacity-25" />}
                  <div className="relative z-10 flex flex-col items-center">
                    <span className="mb-2 flex size-11 items-center justify-center rounded-full bg-blue-100 text-primary"><ImagePlus className="size-5" /></span>
                    <span className="font-semibold">Drag an image here or browse</span>
                    <span className="mt-1 text-xs text-muted-foreground">JPEG, PNG or WebP, up to 5 MB</span>
                  <Button type="button" variant="outline" size="sm" className="mt-4" disabled={uploading} onClick={(event) => { event.stopPropagation(); fileInput.current?.click(); }}>Choose file</Button>
                  </div>
                </div>
                {fileName && <div className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate">{fileName}</span>
                  {uploading ? <span className="flex shrink-0 items-center gap-2 text-muted-foreground"><LoaderCircle className="size-4 animate-spin" />Uploading</span> : imageUrl ? <span className="flex shrink-0 items-center gap-1 text-emerald-700"><CheckCircle2 className="size-4" />Ready</span> : null}
                  <button type="button" disabled={uploading} className="rounded p-1 text-muted-foreground hover:bg-muted disabled:opacity-50" onClick={() => { setFileName(""); setImageUrl(null); setImagePreview(null); setUploadError(null); }} aria-label="Remove selected image"><X className="size-4" /></button>
                  {uploading && <span className="sr-only">Image upload in progress</span>}
                </div>}
                {uploading && <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-2/3 animate-pulse rounded-full bg-primary" /></div>}
                {uploadError && <p role="alert" className="text-sm text-destructive">{uploadError}</p>}
                {imageUrl && !fileName && <div className="flex items-center justify-between text-xs text-muted-foreground"><span>Current image is set</span><button type="button" className="underline underline-offset-2 hover:text-foreground" onClick={() => { setImageUrl(null); setImagePreview(null); }}>Remove image</button></div>}
              </div>

              <div className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-4 py-3">
                <div><p className="text-sm font-semibold">Visible on website</p><p className="text-xs text-muted-foreground">Customers can book this service online.</p></div>
                <Switch checked={form.is_active} onCheckedChange={(checked) => setForm((current) => ({ ...current, is_active: checked }))} aria-label="Visible on website" />
              </div>
            </div>

            <div className="flex shrink-0 justify-end gap-2 border-t bg-background px-6 py-3">
              <Button type="button" variant="outline" disabled={saving || uploading} onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving || uploading || (Boolean(fileName) && !imageUrl) || form.title.trim().length < 2 || form.description.trim().length < 10}>
                {saving ? <><LoaderCircle className="size-4 animate-spin" />Saving...</> : editing ? "Save service" : "Add service"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ServiceCardSkeleton() {
  return <div className="overflow-hidden rounded-lg border bg-card">
    <Skeleton className="h-40 w-full rounded-none" />
    <div className="space-y-3 px-4 py-4"><Skeleton className="h-5 w-36" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /></div>
    <div className="flex items-center justify-between border-t px-4 py-3"><Skeleton className="h-5 w-36" /><Skeleton className="h-9 w-20 rounded-md" /></div>
  </div>;
}
