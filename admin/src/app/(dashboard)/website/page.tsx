"use client";

import { ExternalLink, LoaderCircle, Save } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ContentPanel, Fields, ItemsEditor, LinesField } from "@/src/components/website/content-fields";
import type { FieldSpec, UploadImage } from "@/src/components/website/content-fields";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Switch } from "@/src/components/ui/switch";
import { PageLoader } from "@/src/components/layout/page-loader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/components/ui/tabs";
import { WEBSITE_URL } from "@/src/lib/website";
import type { CopyKey, Metric, Project, SectionCopy, SiteIdentity, TextCard, WebsiteContent, WebsiteSnapshot, Worker } from "@/src/lib/website";
import { fetchAPI } from "@/src/utils/apiService";

// Each tab: what it edits, in one plain line, and the website page to open beside it.
const tabs = [
  { name: "Business details", page: "/", hint: "Your name, phone, email, address and social links. They appear in the header, footer and contact page." },
  { name: "Home", page: "/", hint: "The homepage, top to bottom. Open a section to edit it." },
  { name: "Services", page: "/services", hint: "Headings and lists on the services pages. The services themselves are managed under Services in the menu." },
  { name: "About", page: "/about", hint: "Your story, values and the About page photos." },
  { name: "Team", page: "/about", hint: "The people shown on the About page." },
  { name: "Projects", page: "/", hint: "Photos of past work, shown in the gallery on the homepage." },
  { name: "Contact", page: "/contact", hint: "The headings on the contact page. Messages people send arrive under Inquiries." },
] as const;
const copyFields: FieldSpec<SectionCopy>[] = [
  { key: "eyebrow", label: "Small line above the heading", hint: "Optional, a few words." },
  { key: "title", label: "Heading" },
  { key: "description", label: "Text under the heading", kind: "textarea" },
];
const textFields: FieldSpec<TextCard>[] = [
  { key: "title", label: "Title" },
  { key: "description", label: "Description", kind: "textarea" },
];
const metricFields: FieldSpec<Metric>[] = [
  { key: "value", label: "Number", hint: "For example 250+" },
  { key: "label", label: "What it counts", hint: "For example projects delivered" },
];
const businessFields: FieldSpec<SiteIdentity>[] = [
  { key: "name", label: "Business name" }, { key: "initials", label: "Short initials", hint: "Used where the logo is too small, for example BC." },
  { key: "tagline", label: "Short description", kind: "textarea", hint: "One or two sentences, shown in the footer." },
  { key: "legal_line", label: "ABN and licence number", hint: "Optional, shown at the bottom of every page." },
];
const contactFields: FieldSpec<SiteIdentity>[] = [
  { key: "phone", label: "Phone" }, { key: "email", label: "Email" },
  { key: "address", label: "Office address" }, { key: "hours", label: "Opening hours" },
  { key: "location_caption", label: "Map caption", hint: "The line shown on the map, for example Head office, Richmond." },
];
const socialFields: FieldSpec<SiteIdentity>[] = [
  { key: "facebook_url", label: "Facebook", kind: "url", hint: "Full link, starting with https://. Leave empty to hide." },
  { key: "instagram_url", label: "Instagram", kind: "url" },
  { key: "linkedin_url", label: "LinkedIn", kind: "url" },
];
const workerFields: FieldSpec<Worker>[] = [
  { key: "name", label: "Name" }, { key: "role", label: "Role" },
  { key: "image", label: "Photo", kind: "image" },
  { key: "bio", label: "Short bio", kind: "textarea" },
  { key: "linkedin_url", label: "LinkedIn (optional)", kind: "url" },
  { key: "instagram_url", label: "Instagram (optional)", kind: "url" },
];
const projectFields: FieldSpec<Project>[] = [
  { key: "title", label: "Project name" }, { key: "category", label: "Category", hint: "Must match one of the gallery categories above." },
  { key: "location", label: "Suburb" }, { key: "image", label: "Photo", kind: "image" },
];
const newTextCard = (id: string): TextCard => ({ id, title: "", description: "" });
const lines = (values: string[]) => values.map((value) => value.trim()).filter(Boolean);

function prepareContent(content: WebsiteContent): WebsiteContent {
  return {
    ...content,
    home_checklist: lines(content.home_checklist),
    service_inclusions: lines(content.service_inclusions),
    filters: {
      services: lines(content.filters.services),
      work: lines(content.filters.work),
    },
  };
}

function Visibility({ checked, onChange }: { checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 text-sm font-medium">
      <Switch checked={checked} onCheckedChange={onChange} />
      {checked ? "Shown on the website" : "Hidden from the website"}
    </label>
  );
}

export default function WebsiteEditorPage() {
  const [snapshot, setSnapshot] = useState<WebsiteSnapshot | null>(null);
  const [busy, setBusy] = useState<"loading" | "saving" | "uploading" | null>("loading");
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);
  const pendingUpload = useRef(false);
  const [tab, setTab] = useState<string>(tabs[0].name);
  const current = tabs.find((entry) => entry.name === tab) ?? tabs[0];

  useEffect(() => {
    let mounted = true;
    void fetchAPI<WebsiteSnapshot>({ endPoint: "admin/website-content" }).then((result) => {
      if (!mounted) return;
      setSnapshot(result.data);
      if (!result.success) setFeedback({ error: true, text: result.error || "Could not load website content." });
      setBusy(null);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function reload() {
    setFeedback(null);
    setBusy("loading");
    const result = await fetchAPI<WebsiteSnapshot>({ endPoint: "admin/website-content" });
    if (result.success && result.data) {
      setSnapshot(result.data);
      setDirty(false);
    } else {
      setFeedback({ error: true, text: result.error || "Could not load website content." });
    }
    setBusy(null);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!snapshot || busy || !dirty) return;
    setFeedback(null);
    setBusy("saving");
    const payload = { revision: snapshot.revision, content: prepareContent(snapshot.content) };
    const result = await fetchAPI<WebsiteSnapshot>({
      endPoint: "admin/website-content",
      method: "PUT",
      data: payload,
    });
    if (result.success && result.data) {
      setSnapshot(result.data);
      setDirty(false);
      setFeedback({ error: false, text: "Published. The website now shows your changes." });
    } else {
      setFeedback({ error: true, text: result.error || "Could not save website content." });
    }
    setBusy(null);
  }

  const upload: UploadImage = async (file, apply) => {
    if (busy || pendingUpload.current) return;
    pendingUpload.current = true;
    setBusy("uploading");
    setFeedback(null);
    const data = new FormData();
    data.set("file", file);
    const result = await fetchAPI<{ url: string }>({ endPoint: "admin/uploads", method: "POST", data });
    if (result.success && result.data) apply(result.data.url);
    else setFeedback({ error: true, text: result.error || "Could not upload image." });
    pendingUpload.current = false;
    setBusy(null);
  };

  function update<K extends keyof WebsiteContent>(key: K, next: WebsiteContent[K]) {
    setSnapshot((current) => current && { ...current, content: { ...current.content, [key]: next } });
    setDirty(true);
  }

  const content = snapshot?.content;
  function editCopy(key: CopyKey, title: string, description?: string, open?: boolean) {
    if (!content) return null;
    return (
      <ContentPanel title={title} description={description} open={open}>
        <Fields value={content.sections[key]} fields={copyFields} onChange={(next) => update("sections", { ...content.sections, [key]: next })} />
      </ContentPanel>
    );
  }

  return (
    <form onSubmit={save} noValidate className="space-y-5">
      <div>
        <h1 className="text-3xl font-bold">Website</h1>
        <p className="mt-1 text-muted-foreground">Change the words and photos on your public website. Nothing goes live until you press Publish.</p>
      </div>
      {feedback && <p role={feedback.error ? "alert" : "status"} className={"rounded-lg border p-3 text-sm font-medium " + (feedback.error ? "border-destructive/40 bg-destructive-soft text-destructive" : "border-transparent bg-status-approved-background text-status-approved")}>{feedback.text}</p>}
      {busy === "loading" && <PageLoader label="Loading your website content…" compact />}
      {content && (
        <fieldset disabled={Boolean(busy)}>
          <Tabs value={tab} onValueChange={(next) => setTab(String(next))}>
            <TabsList className="mb-4 w-full justify-start overflow-x-auto overflow-y-hidden">
              {tabs.map((tab) => <TabsTrigger key={tab.name} value={tab.name}>{tab.name}</TabsTrigger>)}
            </TabsList>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-primary-soft px-4 py-3">
                <p className="text-sm text-foreground">{current.hint}</p>
                <a href={WEBSITE_URL + current.page} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline">
                  View this page <ExternalLink className="size-4" aria-hidden /><span className="sr-only">(opens in a new tab)</span>
                </a>
            </div>
            <TabsContent value="Business details" className="space-y-3">
              <ContentPanel title="Logo" description="Shown in the website header, footer and login window." open>
                <Fields value={content.identity} fields={[
                  { key: "logo_url", label: "Your logo", kind: "image", hint: "A square logo or a PNG with a clear background works best. Leave empty to use the BuildCo logo." },
                ]} onChange={(next) => update("identity", { ...next, logo_url: next.logo_url || null })} upload={upload} />
                {content.identity.logo_url && (
                  <Button type="button" variant="outline" size="sm" onClick={() => update("identity", { ...content.identity, logo_url: null })}>
                    Go back to the BuildCo logo
                  </Button>
                )}
              </ContentPanel>
              <ContentPanel title="Business" description="Name, description and licence details." open>
                <Fields value={content.identity} fields={businessFields} onChange={(next) => update("identity", next)} />
              </ContentPanel>
              <ContentPanel title="Contact details" description="How customers reach you." open>
                <Fields value={content.identity} fields={contactFields} onChange={(next) => update("identity", next)} />
              </ContentPanel>
              <ContentPanel title="Social media" description="Links shown in the footer. Leave a box empty to hide that icon.">
                <Fields value={content.identity} fields={socialFields} onChange={(next) => update("identity", next)} />
              </ContentPanel>
            </TabsContent>
            <TabsContent value="Home" className="space-y-3">
              {editCopy("home_hero", "Top of the homepage", "The big headline and text visitors see first.", true)}
              <ContentPanel title="Homepage photos and badges" description="The photos at the top and the small badges on them.">
                <Fields value={content.images} fields={[
                  { key: "home_background", label: "Large background photo", kind: "image" },
                  { key: "home_foreground", label: "Front photo (team on site)", kind: "image" },
                  { key: "home_accent", label: "Second small photo", kind: "image" },
                  { key: "home_about_accent", label: "Photo beside the About section", kind: "image" },
                ]} onChange={(next) => update("images", next)} upload={upload} />
                <label className="grid gap-1.5 text-sm font-medium">
                  Badge under the photos
                  <Input value={content.inspection_label} onChange={(event) => update("inspection_label", event.target.value)} />
                  <span className="text-xs font-normal text-muted-foreground">For example Free site inspection.</span>
                </label>
                <Fields value={content.experience} fields={[
                  { key: "value", label: "Experience badge: number", hint: "For example 15+" },
                  { key: "label", label: "Experience badge: text", hint: "For example years building" },
                ]} onChange={(next) => update("experience", next)} />
              </ContentPanel>
              <ItemsEditor title="Key figures" description="Optional numbers under the headline. Use real figures only; leave empty to hide the row."
                items={content.metrics} label={(item) => [item.value, item.label].filter(Boolean).join(" ")} addLabel="Add a figure"
                create={(id) => ({ id, value: "", label: "" })} onChange={(next) => update("metrics", next)}>
                {(item, change) => <Fields value={item} fields={metricFields} onChange={change} />}
              </ItemsEditor>
              {editCopy("home_services", "Services section", "The heading above your service cards. The cards come from Services in the menu.")}
              {editCopy("home_about", "About section", "The short introduction to your business.")}
              <ContentPanel title="About section checklist" description="The ticked points beside the About section.">
                <LinesField label="Points" values={content.home_checklist} onChange={(next) => update("home_checklist", next)} />
              </ContentPanel>
              {editCopy("home_difference", "Why choose us: heading")}
              <ItemsEditor title="Why choose us: reasons" items={content.differences} label={(item) => item.title}
                addLabel="Add a reason" create={newTextCard} onChange={(next) => update("differences", next)}>
                {(item, change) => <Fields value={item} fields={textFields} onChange={change} />}
              </ItemsEditor>
              {editCopy("home_process", "How booking works: heading")}
              <ItemsEditor title="How booking works: steps" items={content.process} label={(item) => item.title}
                addLabel="Add a step" create={newTextCard} onChange={(next) => update("process", next)}>
                {(item, change) => <Fields value={item} fields={textFields} onChange={change} />}
              </ItemsEditor>
              {editCopy("home_faq", "Questions: heading")}
              <ItemsEditor title="Questions and answers" items={content.questions} label={(item) => item.title}
                addLabel="Add a question" create={newTextCard} onChange={(next) => update("questions", next)}>
                {(item, change) => <Fields value={item} fields={[
                  { key: "title", label: "Question" }, { key: "description", label: "Answer", kind: "textarea" },
                ]} onChange={change} />}
              </ItemsEditor>
              {editCopy("home_cta", "Closing message", "The invitation to book at the bottom of the homepage.")}
            </TabsContent>
            <TabsContent value="Services" className="space-y-3">
              <Link className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline" href="/services">Add, edit or hide services</Link>
              {editCopy("services", "Services page heading", "The top of the services page.", true)}
              <ContentPanel title="Service categories" description="The filter buttons on the services page.">
                <LinesField label="Categories" values={content.filters.services} onChange={(next) => update("filters", { ...content.filters, services: next })} />
              </ContentPanel>
              {editCopy("service_detail", "Single service page heading", "Shown when someone opens one service.")}
              <ContentPanel title="What’s included" description="The ticked list on every single service page.">
                <LinesField label="Included items" values={content.service_inclusions} onChange={(next) => update("service_inclusions", next)} />
              </ContentPanel>
              {editCopy("service_booking", "Booking box", "The box inviting people to book that service.")}
            </TabsContent>
            <TabsContent value="About" className="space-y-3">
              {editCopy("about", "Top of the About page", undefined, true)}
              {editCopy("story", "Our story")}
              <ContentPanel title="About page photos">
                <Fields value={content.images} fields={[
                  { key: "about_background", label: "Top banner photo", kind: "image" },
                  { key: "about_story", label: "Photo beside Our story", kind: "image" },
                ]} onChange={(next) => update("images", next)} upload={upload} />
              </ContentPanel>
              {editCopy("values", "Our values: heading")}
              <ItemsEditor title="Our values" items={content.values} label={(item) => item.title} addLabel="Add a value"
                create={newTextCard} onChange={(next) => update("values", next)}>
                {(item, change) => <Fields value={item} fields={textFields} onChange={change} />}
              </ItemsEditor>
            </TabsContent>
            <TabsContent value="Team" className="space-y-3">
              {editCopy("team", "Team heading", "The heading above the team on the About page.")}
              <ItemsEditor<Worker> title="Team members" description="Switch someone off to hide them without deleting." items={content.team} label={(item) => item.name + (item.visible ? "" : " (hidden)")} addLabel="Add a team member"
                create={(id) => ({ id, name: "", role: "", image: "", bio: "", linkedin_url: null, instagram_url: null, visible: true })}
                onChange={(next) => update("team", next)}>
                {(item, change) => <>
                  <Visibility checked={item.visible} onChange={(visible) => change({ ...item, visible })} />
                  <Fields value={item} fields={workerFields} onChange={change} upload={upload} />
                </>}
              </ItemsEditor>
            </TabsContent>
            <TabsContent value="Projects" className="space-y-3">
              {editCopy("home_work", "Gallery heading", "The heading above the project photos.")}
              <ContentPanel title="Gallery categories" description="The filter buttons above the photos.">
                <LinesField label="Categories" values={content.filters.work} onChange={(next) => update("filters", { ...content.filters, work: next })} />
              </ContentPanel>
              <ItemsEditor<Project> title="Projects" description="Switch a project off to hide it without deleting." items={content.projects} label={(item) => item.title + (item.visible ? "" : " (hidden)")} addLabel="Add a project"
                create={(id) => ({ id, title: "", category: "", location: "", image: "", visible: true })}
                onChange={(next) => update("projects", next)}>
                {(item, change) => <>
                  <Visibility checked={item.visible} onChange={(visible) => change({ ...item, visible })} />
                  <Fields value={item} fields={projectFields} onChange={change} upload={upload} />
                </>}
              </ItemsEditor>
            </TabsContent>
            <TabsContent value="Contact" className="space-y-3">
              <Link className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline" href="/inquiries">See messages people have sent</Link>
              {editCopy("contact", "Top of the contact page", undefined, true)}
              {editCopy("contact_intro", "Contact details heading", "The heading beside the contact form.")}
            </TabsContent>
          </Tabs>
        </fieldset>
      )}
      {/* Save bar: always in reach, and says plainly whether anything is waiting to go live. */}
      {content && (
        <div className="sticky bottom-0 z-20 -mx-4 border-t bg-card sm:-mx-6">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <p className="text-sm font-medium" role="status">
              {busy === "uploading" ? "Uploading photo…" : dirty ? "You have unpublished changes." : "Everything is published."}
            </p>
            <div className="flex gap-2">
              {dirty && <Button type="button" variant="outline" onClick={() => void reload()} disabled={Boolean(busy)}>Discard changes</Button>}
              <Button type="submit" variant="accent" disabled={!dirty || Boolean(busy)}>
                {busy === "saving" ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
                {busy === "saving" ? "Publishing…" : "Publish changes"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
