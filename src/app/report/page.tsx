"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "@/components/api";
import { prepareImage } from "@/components/imageTools";
import AgentTrace from "@/components/AgentTrace";
import MatchCard from "@/components/MatchCard";
import { CATEGORIES, LOCATIONS } from "@/lib/constants";

const localNow = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

function ReportForm() {
  const params = useSearchParams();
  const [type, setType] = useState<"lost" | "found">(params.get("type") === "found" ? "found" : "lost");
  const [form, setForm] = useState({ title: "", description: "", category: "", color: "", brand: "", location: "", date: localNow() });
  const [photo, setPhoto] = useState<{ dataUrl: string; features: any } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);

  useEffect(() => setType(params.get("type") === "found" ? "found" : "lost"), [params]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try { setPhoto(await prepareImage(f)); } catch { setError("That file couldn't be read as an image. Try a JPG or PNG."); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api("/api/items", {
        json: { ...form, type, date: new Date(form.date).toISOString(), image: photo?.dataUrl ?? null, imageFeatures: photo?.features ?? null },
      });
      setResult(r);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const lost = type === "lost";

  if (result) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12">
        <p className={`text-sm font-bold ${lost ? "text-hivis-deep" : "text-sea-deep"}`}>Report saved</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">
          {result.matches.length ? `${result.matches.length} possible match${result.matches.length > 1 ? "es" : ""}` : "No match yet"}
        </h1>
        <p className="mt-2 text-ink-soft">
          {result.matches.length
            ? lost ? "These found items look like yours. The strongest is first." : "These lost reports look like the item you found."
            : "Nothing similar has been reported yet. Your report stays on the board and will be matched when one comes in."}
        </p>

        <section className="panel mt-8 p-6">
          <h2 className="font-display text-lg font-bold">What the backend did</h2>
          <div className="mt-4"><AgentTrace steps={result.trace} /></div>
        </section>

        <div className="mt-8 space-y-4">
          {result.matches.map((m: any) => <MatchCard key={m.item.id} match={m} />)}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={`/items/${result.item.id}`} className="btn-ink">Open my report</Link>
          <button onClick={() => { setResult(null); setPhoto(null); setForm({ ...form, title: "", description: "", brand: "", color: "" }); }} className="btn-ghost">Report another item</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <div className="flex rounded-full border border-ink/15 bg-white p-1 sm:inline-flex" role="tablist" aria-label="Report type">
        <button role="tab" aria-selected={lost} onClick={() => setType("lost")} className={`flex-1 whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold ${lost ? "bg-hivis text-ink" : "text-ink-soft"}`}>I lost something</button>
        <button role="tab" aria-selected={!lost} onClick={() => setType("found")} className={`flex-1 whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold ${!lost ? "bg-sea text-white" : "text-ink-soft"}`}>I found something</button>
      </div>
      <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
        {lost ? "Tell us what you lost" : "Tell us what you found"}
      </h1>
      <p className="mt-2 max-w-xl text-ink-soft">
        {lost ? "The more specific you are — stickers, scratches, what was inside — the better the match." : "Thank you. A clear photo and the exact spot help the owner recognise it."}
      </p>

      <form onSubmit={submit} className="mt-10 grid gap-6 md:grid-cols-[220px_1fr]">
        <div>
          <span className="label">Photo</span>
          <label className="tag flex aspect-[3/4] cursor-pointer flex-col items-center justify-center bg-white pt-6 text-center shadow-tag ring-1 ring-ink/5 hover:ring-cobalt/40">
            <span className="tag-hole" aria-hidden />
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.dataUrl} alt="Your photo" className="mx-3 mb-3 h-full w-[calc(100%-24px)] rounded-xl object-cover" />
            ) : (
              <span className="px-6 text-sm text-ink-soft">
                <span className="block text-3xl" aria-hidden>📷</span>
                <span className="mt-2 block font-semibold text-ink">Add a photo</span>
                Optional, but photos improve matching
              </span>
            )}
            <input type="file" accept="image/*" className="sr-only" onChange={onPhoto} />
          </label>
          {photo && <button type="button" onClick={() => setPhoto(null)} className="mt-2 text-sm text-ink-soft underline">Remove photo</button>}
        </div>

        <div className="space-y-5">
          <div>
            <label className="label" htmlFor="title">What is it?</label>
            <input id="title" className="field" placeholder={lost ? "e.g. Black Samsung phone with blue case" : "e.g. Brown leather wallet"} value={form.title} onChange={set("title")} />
          </div>
          <div>
            <label className="label" htmlFor="description">Description</label>
            <textarea id="description" rows={4} className="field" placeholder="Colour, brand, marks, stickers, damage, what's attached or inside…" value={form.description} onChange={set("description")} required={!photo} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="category">Category</label>
              <select id="category" className="field" value={form.category} onChange={set("category")}>
                <option value="">Detect for me</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="color">Colour</label>
              <input id="color" className="field" placeholder="e.g. Navy" value={form.color} onChange={set("color")} />
            </div>
            <div>
              <label className="label" htmlFor="brand">Brand</label>
              <input id="brand" className="field" placeholder="If known" value={form.brand} onChange={set("brand")} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="location">{lost ? "Where did you lose it?" : "Where did you find it?"}</label>
              <select id="location" className="field" value={form.location} onChange={set("location")} required>
                <option value="" disabled>Choose a place</option>
                {LOCATIONS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="date">When?</label>
              <input id="date" type="datetime-local" className="field" value={form.date} onChange={set("date")} required />
            </div>
          </div>
          {error && <p className="rounded-xl bg-alarm-wash px-3 py-2 text-sm text-alarm" role="alert">{error}</p>}
          <button className={`${lost ? "btn-lost" : "btn-found"} w-full !py-3 !text-base`} disabled={busy}>
            {busy ? "Matching against every report…" : lost ? "Report lost item and find matches" : "Report found item and find the owner"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Page() {
  return <Suspense><ReportForm /></Suspense>;
}
