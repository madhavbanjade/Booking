"use client";

import { LoaderCircle, Save } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { ContentPanel, Fields, ItemsEditor, LinesField } from "@/src/components/website/content-fields";
import type { FieldSpec, UploadImage } from "@/src/components/website/content-fields";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/src/components/ui/tabs";
import type { CopyKey, Metric, Milestone, Project, Ratings, SectionCopy, SiteIdentity, TextCard, WebsiteContent, WebsiteSnapshot, Worker, Review } from "@/src/lib/website";
import { fetchAPI } from "@/src/utils/apiService";

const tabs = ["Brand & contact", "Home", "Services", "About", "Team", "Projects", "Reviews", "Contact page"];
const copyFields: FieldSpec<SectionCopy>[] = [
  { key: "eyebrow", label: "Section label" },
  { key: "title", label: "Heading" },
  { key: "description", label: "Description", kind: "textarea" },
];
const textFields: FieldSpec<TextCard>[] = [
  { key: "title", label: "Title" },
  { key: "description", label: "Description", kind: "textarea" },
];
const metricFields: FieldSpec<Metric>[] = [{ key: "value", label: "Value" }, { key: "label", label: "Label" }];
const identityFields: FieldSpec<SiteIdentity>[] = [
  { key: "name", label: "Business name" }, { key: "initials", label: "Brand initials" },
  { key: "tagline", label: "Footer description", kind: "textarea" },
  { key: "phone", label: "Phone" }, { key: "email", label: "Email" },
  { key: "address", label: "Office address" }, { key: "hours", label: "Office hours" },
  { key: "location_caption", label: "Office location caption" }, { key: "legal_line", label: "ABN and licence line" },
  { key: "instagram_url", label: "Instagram URL", kind: "url" },
  { key: "facebook_url", label: "Facebook URL", kind: "url" },
  { key: "linkedin_url", label: "LinkedIn URL", kind: "url" },
];
const workerFields: FieldSpec<Worker>[] = [
  { key: "name", label: "Name" }, { key: "role", label: "Role" },
  { key: "image", label: "Portrait URL or path", kind: "image" },
  { key: "bio", label: "Bio", kind: "textarea" },
  { key: "linkedin_url", label: "LinkedIn URL", kind: "url" },
  { key: "instagram_url", label: "Instagram URL", kind: "url" },
];
const projectFields: FieldSpec<Project>[] = [
  { key: "title", label: "Project title" }, { key: "category", label: "Category" },
  { key: "location", label: "Location" }, { key: "image", label: "Project photo URL or path", kind: "image" },
];
const reviewFields: FieldSpec<Review>[] = [
  { key: "name", label: "Reviewer" }, { key: "location", label: "Location" },
  { key: "service", label: "Service shown on review" }, { key: "category", label: "Filter category" },
  { key: "rating", label: "Stars", kind: "number", min: 1, max: 5 },
  { key: "quote", label: "Review", kind: "textarea" },
];
const ratingsFields: FieldSpec<Ratings>[] = [
  { key: "label", label: "Homepage label" },
  { key: "average", label: "Average rating", kind: "number", min: 0, max: 5, step: "0.1" },
  { key: "caption", label: "Review count caption" },
];
const milestoneFields: FieldSpec<Milestone>[] = [{ key: "year", label: "Year" }, ...textFields];
const newTextCard = (id: string): TextCard => ({ id, title: "", description: "" });
const lines = (values: string[]) => values.map((value) => value.trim()).filter(Boolean);

function prepareContent(content: WebsiteContent): WebsiteContent {
  return {
    ...content,
    credentials: lines(content.credentials),
    home_checklist: lines(content.home_checklist),
    service_inclusions: lines(content.service_inclusions),
    filters: {
      services: lines(content.filters.services),
      work: lines(content.filters.work),
      reviews: lines(content.filters.reviews),
    },
  };
}

function Visibility({ checked, onChange }: { checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <label className="mt-4 flex items-center gap-2 text-sm">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      Visible on the website
    </label>
  );
}

export default function WebsiteEditorPage() {
  const [snapshot, setSnapshot] = useState<WebsiteSnapshot | null>(null);
  const [busy, setBusy] = useState<"loading" | "saving" | "uploading" | null>("loading");
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);
  const [dirty, setDirty] = useState(false);
  const pendingUpload = useRef(false);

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
      setFeedback({ error: false, text: "Website changes published." });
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
  function editCopy(key: CopyKey, title: string) {
    if (!content) return null;
    return (
      <ContentPanel title={title}>
        <Fields value={content.sections[key]} fields={copyFields} onChange={(next) => update("sections", { ...content.sections, [key]: next })} />
      </ContentPanel>
    );
  }

  return (
    <form onSubmit={save} noValidate className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Website</h1>
          <p className="mt-1 text-sm text-muted-foreground">Edit the content visitors see on the public website.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => void reload()} disabled={Boolean(busy)}>
            {dirty ? "Discard edits and reload" : "Reload saved content"}
          </Button>
          <Button type="submit" disabled={!dirty || Boolean(busy)}>
            {busy === "saving" ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
            {busy === "saving" ? "Saving…" : "Save website changes"}
          </Button>
        </div>
      </div>
      {feedback && <p role={feedback.error ? "alert" : "status"} className={"rounded-lg border p-3 text-sm " + (feedback.error ? "text-destructive" : "text-emerald-700")}>{feedback.text}</p>}
      {busy === "loading" && <p role="status">Loading website content…</p>}
      {busy === "uploading" && <p role="status">Uploading image…</p>}
      {content && (
        <fieldset disabled={Boolean(busy)}>
          <Tabs defaultValue={tabs[0]}>
            <TabsList className="mb-3 max-w-full overflow-x-auto">
              {tabs.map((tab) => <TabsTrigger key={tab} value={tab}>{tab}</TabsTrigger>)}
            </TabsList>
            <TabsContent value="Brand & contact" className="space-y-4">
              <ContentPanel title="Brand, footer and contact details">
                <Fields value={content.identity} fields={identityFields} onChange={(next) => update("identity", next)} />
              </ContentPanel>
            </TabsContent>
            <TabsContent value="Home" className="space-y-4">
              {editCopy("home_hero", "Homepage headline")}
              <ContentPanel title="Homepage images and badges">
                <Fields value={content.images} fields={[
                  { key: "home_background", label: "Hero background URL or path", kind: "image" },
                  { key: "home_foreground", label: "Crew photo URL or path", kind: "image" },
                  { key: "home_accent", label: "Framing photo URL or path", kind: "image" },
                  { key: "home_about_accent", label: "About preview photo URL or path", kind: "image" },
                ]} onChange={(next) => update("images", next)} upload={upload} />
                <label className="grid gap-1.5 text-sm font-medium">
                  Inspection label
                  <Input value={content.inspection_label} onChange={(event) => update("inspection_label", event.target.value)} />
                </label>
                <Fields value={content.experience} fields={[
                  { key: "value", label: "Experience value" }, { key: "label", label: "Experience label" },
                ]} onChange={(next) => update("experience", next)} />
              </ContentPanel>
              <ItemsEditor title="Homepage figures" items={content.metrics} label={(item) => item.label} addLabel="Add figure"
                create={(id) => ({ id, value: "", label: "" })} onChange={(next) => update("metrics", next)}>
                {(item, change) => <Fields value={item} fields={metricFields} onChange={change} />}
              </ItemsEditor>
              {editCopy("home_services", "Services preview heading")}
              {editCopy("home_about", "About preview heading")}
              <ContentPanel title="About preview checklist">
                <LinesField label="Checklist" values={content.home_checklist} onChange={(next) => update("home_checklist", next)} />
              </ContentPanel>
              {editCopy("home_difference", "BuildCo difference heading")}
              <ItemsEditor title="BuildCo difference cards" items={content.differences} label={(item) => item.title}
                addLabel="Add point" create={newTextCard} onChange={(next) => update("differences", next)}>
                {(item, change) => <Fields value={item} fields={textFields} onChange={change} />}
              </ItemsEditor>
              {editCopy("home_history", "Company history heading")}
              <ItemsEditor title="Milestones" items={content.milestones} label={(item) => item.year + " " + item.title}
                addLabel="Add milestone" create={(id) => ({ ...newTextCard(id), year: "" })} onChange={(next) => update("milestones", next)}>
                {(item, change) => <Fields value={item} fields={milestoneFields} onChange={change} />}
              </ItemsEditor>
              {editCopy("home_process", "Booking overview heading")}
              <ItemsEditor title="Booking overview steps" items={content.process} label={(item) => item.title}
                addLabel="Add step" create={newTextCard} onChange={(next) => update("process", next)}>
                {(item, change) => <Fields value={item} fields={textFields} onChange={change} />}
              </ItemsEditor>
              {editCopy("home_faq", "Frequently asked questions heading")}
              <ItemsEditor title="Questions and answers" items={content.questions} label={(item) => item.title}
                addLabel="Add question" create={newTextCard} onChange={(next) => update("questions", next)}>
                {(item, change) => <Fields value={item} fields={[
                  { key: "title", label: "Question" }, { key: "description", label: "Answer", kind: "textarea" },
                ]} onChange={change} />}
              </ItemsEditor>
              {editCopy("home_cta", "Closing invitation")}
            </TabsContent>
            <TabsContent value="Services" className="space-y-4">
              {editCopy("services", "Services page heading")}
              {editCopy("service_detail", "Service detail heading")}
              {editCopy("service_booking", "Service booking panel")}
              <ContentPanel title="Catalogue and service details">
                <LinesField label="Service filters" values={content.filters.services} onChange={(next) => update("filters", { ...content.filters, services: next })} />
                <LinesField label="What’s included" values={content.service_inclusions} onChange={(next) => update("service_inclusions", next)} />
                <Link className="text-sm font-medium text-primary underline" href="/services">Manage service records and homepage order</Link>
              </ContentPanel>
            </TabsContent>
            <TabsContent value="About" className="space-y-4">
              {editCopy("about", "About page heading")}
              {editCopy("story", "Our story")}
              {editCopy("values", "Mission and values heading")}
              <ContentPanel title="About images and credentials">
                <Fields value={content.images} fields={[
                  { key: "about_background", label: "About hero URL or path", kind: "image" },
                  { key: "about_story", label: "Story photo URL or path", kind: "image" },
                ]} onChange={(next) => update("images", next)} upload={upload} />
                <LinesField label="Credentials" values={content.credentials} onChange={(next) => update("credentials", next)} />
              </ContentPanel>
              <ItemsEditor title="Values" items={content.values} label={(item) => item.title} addLabel="Add value"
                create={newTextCard} onChange={(next) => update("values", next)}>
                {(item, change) => <Fields value={item} fields={textFields} onChange={change} />}
              </ItemsEditor>
            </TabsContent>
            <TabsContent value="Team" className="space-y-4">
              {editCopy("home_team", "Homepage team heading")}
              {editCopy("team", "About page team heading")}
              <ItemsEditor<Worker> title="Team members" items={content.team} label={(item) => item.name} addLabel="Add team member"
                create={(id) => ({ id, name: "", role: "", image: "", bio: "", linkedin_url: null, instagram_url: null, visible: true })}
                onChange={(next) => update("team", next)}>
                {(item, change) => <>
                  <Fields value={item} fields={workerFields} onChange={change} upload={upload} />
                  <Visibility checked={item.visible} onChange={(visible) => change({ ...item, visible })} />
                </>}
              </ItemsEditor>
            </TabsContent>
            <TabsContent value="Projects" className="space-y-4">
              {editCopy("home_work", "Project gallery heading")}
              <ContentPanel title="Gallery filters">
                <LinesField label="Categories" values={content.filters.work} onChange={(next) => update("filters", { ...content.filters, work: next })} />
              </ContentPanel>
              <ItemsEditor<Project> title="Projects" items={content.projects} label={(item) => item.title} addLabel="Add project"
                create={(id) => ({ id, title: "", category: "", location: "", image: "", visible: true })}
                onChange={(next) => update("projects", next)}>
                {(item, change) => <>
                  <Fields value={item} fields={projectFields} onChange={change} upload={upload} />
                  <Visibility checked={item.visible} onChange={(visible) => change({ ...item, visible })} />
                </>}
              </ItemsEditor>
            </TabsContent>
            <TabsContent value="Reviews" className="space-y-4">
              {editCopy("reviews", "Reviews page heading")}
              <ContentPanel title="Rating summary and filters">
                <Fields value={content.ratings} fields={ratingsFields} onChange={(next) => update("ratings", next)} />
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {content.ratings.distribution.map((value, index) => (
                    <label className="grid gap-1.5 text-sm font-medium" key={index}>
                      {5 - index} star %
                      <Input type="number" value={value} min={0} max={100} onChange={(event) => {
                        const distribution = content.ratings.distribution.slice();
                        distribution[index] = Number(event.target.value);
                        update("ratings", { ...content.ratings, distribution });
                      }} />
                    </label>
                  ))}
                </div>
                <LinesField label="Review filters" values={content.filters.reviews} onChange={(next) => update("filters", { ...content.filters, reviews: next })} />
              </ContentPanel>
              <ItemsEditor<Review> title="Client reviews" items={content.reviews} label={(item) => item.name} addLabel="Add review"
                create={(id) => ({ id, name: "", location: "", service: "", category: "", quote: "", rating: 5, visible: true })}
                onChange={(next) => update("reviews", next)}>
                {(item, change) => <>
                  <Fields value={item} fields={reviewFields} onChange={change} />
                  <Visibility checked={item.visible} onChange={(visible) => change({ ...item, visible })} />
                </>}
              </ItemsEditor>
            </TabsContent>
            <TabsContent value="Contact page" className="space-y-4">
              {editCopy("contact", "Contact page heading")}
              {editCopy("contact_intro", "Contact information heading")}
              <Link className="text-sm font-medium text-primary underline" href="/inquiries">View submitted inquiries</Link>
            </TabsContent>
          </Tabs>
        </fieldset>
      )}
    </form>
  );
}
