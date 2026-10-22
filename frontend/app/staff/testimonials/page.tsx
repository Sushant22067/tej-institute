"use client";

import { useCallback, useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

type RecordItem = {
  id: string;
  name: string;
  category: string;
  text: string;
  mediaType: "TEXT" | "IMAGE" | "VIDEO";
  published: boolean;
  displayOrder: number;
  fileName?: string | null;
  mediaUrl?: string | null;
};

type FormState = { name: string; category: string; text: string; mediaType: "TEXT" | "IMAGE" | "VIDEO"; published: boolean; displayOrder: string };
const emptyForm: FormState = { name: "", category: "", text: "", mediaType: "TEXT", published: false, displayOrder: "0" };

export default function StaffTestimonialsPage() {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [removeMedia, setRemoveMedia] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/staff/testimonials", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Could not load testimonials.");
      setRecords(data.testimonials);
      setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not load testimonials."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const reset = () => { setForm(emptyForm); setFile(null); setEditingId(null); setRemoveMedia(false); const input = document.getElementById("testimonial-file") as HTMLInputElement | null; if (input) input.value = ""; };
  const startEdit = (item: RecordItem) => {
    setEditingId(item.id);
    setForm({ name: item.name, category: item.category, text: item.text, mediaType: item.mediaType, published: item.published, displayOrder: String(item.displayOrder) });
    setFile(null); setRemoveMedia(false); setMessage(""); setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const changeFile = (event: ChangeEvent<HTMLInputElement>) => setFile(event.target.files?.[0] ?? null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSaving(true); setMessage(""); setError("");
    try {
      if (form.mediaType !== "TEXT" && !file && !editingId) throw new Error("Choose a photo or video file.");
      if (file && file.size > 100 * 1024 * 1024) throw new Error("Maximum upload size is 100 MB.");
      const body = new FormData();
      body.set("name", form.name); body.set("category", form.category); body.set("text", form.text);
      body.set("mediaType", form.mediaType); body.set("published", String(form.published)); body.set("displayOrder", form.displayOrder);
      if (file) body.set("file", file);
      if (removeMedia) body.set("removeMedia", "true");
      const response = await fetch(editingId ? `/api/staff/testimonials/${editingId}` : "/api/staff/testimonials", { method: editingId ? "PATCH" : "POST", body });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to save testimonial.");
      setMessage(editingId ? "Testimonial updated successfully." : "Testimonial created successfully.");
      reset(); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save testimonial."); }
    finally { setSaving(false); }
  };

  const togglePublished = async (item: RecordItem) => {
    const body = new FormData(); body.set("name", item.name); body.set("category", item.category); body.set("text", item.text); body.set("mediaType", item.mediaType); body.set("published", String(!item.published)); body.set("displayOrder", String(item.displayOrder));
    try {
      const response = await fetch(`/api/staff/testimonials/${item.id}`, { method: "PATCH", body }); const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to change publication status.");
      setMessage(!item.published ? "Testimonial published." : "Testimonial unpublished."); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to update publication status."); }
  };

  const remove = async (item: RecordItem) => {
    if (!window.confirm(`Delete the testimonial from ${item.name}? This also attempts to delete its Google Drive media.`)) return;
    try {
      const response = await fetch(`/api/staff/testimonials/${item.id}`, { method: "DELETE" }); const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to delete testimonial.");
      setMessage("Testimonial deleted."); if (editingId === item.id) reset(); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to delete testimonial."); }
  };

  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-700">TEJ Institute · Staff</p><h1 className="mt-2 text-3xl font-black tracking-tight">Testimonials</h1><p className="mt-2 text-sm text-slate-600">Manage student stories, photos and videos shown on the public website.</p></div><button onClick={() => { reset(); setMessage(""); setError(""); }} className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold hover:bg-slate-100">+ New testimonial</button></div>
      {message && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-xl font-extrabold">{editingId ? "Edit testimonial" : "Add testimonial"}</h2>
        <form onSubmit={submit} className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Student name<input required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-cyan-600" /></label>
          <label className="block text-sm font-semibold">Course / category<input required maxLength={120} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. NEET Preparation" className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-cyan-600" /></label>
          <label className="block text-sm font-semibold sm:col-span-2">Testimonial<textarea required maxLength={5000} rows={4} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal outline-none focus:border-cyan-600" /></label>
          <label className="block text-sm font-semibold">Media type<select value={form.mediaType} onChange={(e) => { setForm({ ...form, mediaType: e.target.value as FormState["mediaType"] }); setFile(null); }} className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-normal"><option value="TEXT">Text only</option><option value="IMAGE">Photo</option><option value="VIDEO">Video</option></select></label>
          <label className="block text-sm font-semibold">Display order<input type="number" min="0" step="1" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: e.target.value })} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2.5 font-normal" /></label>
          {form.mediaType !== "TEXT" && <div className="sm:col-span-2"><label htmlFor="testimonial-file" className="block text-sm font-semibold">{editingId ? "Replace media (optional)" : form.mediaType === "VIDEO" ? "Upload video" : "Upload photo"}<input id="testimonial-file" type="file" accept={form.mediaType === "VIDEO" ? "video/mp4,video/webm,video/quicktime" : "image/jpeg,image/png,image/webp,image/avif"} onChange={changeFile} className="mt-2 block w-full rounded-xl border border-slate-300 p-3 text-sm font-normal" /></label><p className="mt-1 text-xs text-slate-500">Maximum 100 MB. Supported video formats: MP4, WebM and MOV.</p>{editingId && <label className="mt-3 flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={removeMedia} onChange={(e) => setRemoveMedia(e.target.checked)} />Remove current media</label>}</div>}
          <label className="flex items-center gap-3 text-sm font-semibold sm:col-span-2"><input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="h-4 w-4" />Publish on the public website</label>
          <div className="flex flex-wrap gap-3 sm:col-span-2"><button disabled={saving} type="submit" className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-50">{saving ? "Saving…" : editingId ? "Save changes" : "Create testimonial"}</button>{editingId && <button type="button" onClick={reset} className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold hover:bg-slate-100">Cancel edit</button>}</div>
        </form>
      </section>

      <section><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">All testimonials</h2><span className="text-sm text-slate-500">{records.length} total</span></div>
        {loading ? <p className="rounded-xl bg-white p-6 text-sm text-slate-500">Loading testimonials…</p> : records.length === 0 ? <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No testimonials yet. Add your first one above.</p> : <div className="grid gap-4 md:grid-cols-2">{records.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h3 className="font-extrabold">{item.name}</h3><p className="mt-1 text-sm text-slate-500">{item.category} · {item.mediaType}</p></div><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${item.published ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{item.published ? "Published" : "Draft"}</span></div><p className="mt-3 line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.text}</p>{item.fileName && <p className="mt-2 truncate text-xs text-slate-500">File: {item.fileName}</p>}<div className="mt-5 flex flex-wrap gap-2"><button onClick={() => startEdit(item)} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold hover:bg-slate-50">Edit</button><button onClick={() => void togglePublished(item)} className="rounded-lg border border-cyan-200 px-3 py-2 text-xs font-bold text-cyan-800 hover:bg-cyan-50">{item.published ? "Unpublish" : "Publish"}</button><button onClick={() => void remove(item)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50">Delete</button></div></article>)}</div>}
      </section>
    </div>
  </main>;
}
