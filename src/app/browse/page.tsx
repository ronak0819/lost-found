"use client";
import { useEffect, useState } from "react";
import ItemTag from "@/components/ItemTag";
import BackendDown from "@/components/BackendDown";
import { api } from "@/components/api";
import { CATEGORIES } from "@/lib/constants";

const TABS = [
  { id: "found", label: "Found items" },
  { id: "lost", label: "Lost items" },
  { id: "", label: "Everything" },
];

export default function Browse() {
  const [type, setType] = useState("found");
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");
  const [items, setItems] = useState<any[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      const params = new URLSearchParams();
      if (type) params.set("type", type);
      if (category) params.set("category", category);
      if (q.trim()) params.set("q", q.trim());
      api<{ items: any[] }>(`/api/items?${params}`)
        .then((r) => { setItems(r.items); setError(""); })
        .catch((e) => setError(e.message));
    }, 200);
    return () => clearTimeout(t);
  }, [type, category, q]);

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">Browse reports</h1>
      <p className="mt-2 max-w-xl text-ink-soft">Everything people have reported lost or found on campus.</p>

      <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex rounded-full border border-ink/15 bg-white p-1" role="tablist" aria-label="Report type">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={type === t.id} onClick={() => setType(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${type === t.id ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}>
              {t.label}
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor="q">Search</label>
        <input id="q" className="field md:max-w-xs" placeholder="Search: phone, wallet, library…" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="sr-only" htmlFor="cat">Category</label>
        <select id="cat" className="field md:max-w-[220px]" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {error && <BackendDown message={error} />}
      {!error && items === null && <p className="mt-10 text-ink-mute">Loading…</p>}
      {items && items.length === 0 && (
        <div className="panel mt-10 p-8">
          <p className="font-display text-xl font-bold">No reports match that</p>
          <p className="mt-1 text-ink-soft">Try a broader search, or report the item so we can match it when it turns up.</p>
        </div>
      )}
      {items && items.length > 0 && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it) => <ItemTag key={it.id} item={it} href={`/items/${it.id}`} />)}
        </div>
      )}
    </div>
  );
}
