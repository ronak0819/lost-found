"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, timeAgo } from "@/components/api";
import MatchCard from "@/components/MatchCard";
import BackendDown from "@/components/BackendDown";
import { CATEGORY_GLYPH } from "@/lib/constants";

export default function ItemPage({ params }: { params: { id: string } }) {
  const [data, setData] = useState<{ item: any; matches: any[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/api/items/${params.id}`).then(setData).catch((e) => setError(e.message));
  }, [params.id]);

  if (error)
    return (
      <div className="mx-auto max-w-3xl px-5 py-12">
        {error.includes("doesn't exist") ? (
          <div className="panel p-8">
            <p className="font-display text-xl font-bold">Report not found</p>
            <p className="mt-1 text-ink-soft">{error}</p>
            <Link href="/browse" className="btn-ink mt-5">Browse reports</Link>
          </div>
        ) : <BackendDown message={error} />}
      </div>
    );
  if (!data) return <p className="mx-auto max-w-5xl px-5 py-12 text-ink-mute">Loading…</p>;

  const { item, matches } = data;
  const lost = item.type === "lost";
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-[380px_1fr]">
      <aside>
        <div className="tag bg-white pt-8 shadow-tag ring-1 ring-ink/5">
          <span className="tag-hole" aria-hidden />
          <div className={`absolute inset-x-0 top-0 h-1.5 ${lost ? "bg-hivis" : "bg-sea"}`} aria-hidden />
          <div className="mx-5 aspect-square overflow-hidden rounded-xl bg-paper-deep">
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full place-items-center text-7xl" aria-hidden>{CATEGORY_GLYPH[item.category] ?? "📦"}</div>
            )}
          </div>
          <div className="p-5">
            <p className={`text-sm font-bold ${lost ? "text-hivis-deep" : "text-sea-deep"}`}>{lost ? "Lost" : "Found"}</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold leading-tight tracking-tight">{item.title}</h1>
            <p className="mt-3 text-ink-soft">{item.description}</p>
            <dl className="mt-5 grid grid-cols-2 gap-y-3 text-sm">
              <dt className="text-ink-mute">Place</dt><dd className="font-medium">{item.locationName}</dd>
              <dt className="text-ink-mute">When</dt><dd className="font-medium">{new Date(item.date).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</dd>
              <dt className="text-ink-mute">Category</dt><dd className="font-medium">{item.category}</dd>
              {item.color && (<><dt className="text-ink-mute">Colour</dt><dd className="font-medium">{item.color}</dd></>)}
              {item.brand && (<><dt className="text-ink-mute">Brand</dt><dd className="font-medium">{item.brand}</dd></>)}
            </dl>
            <p className="mt-5 text-xs text-ink-mute">Reported {timeAgo(item.createdAt)}</p>
          </div>
        </div>
      </aside>

      <section>
        <h2 className="font-display text-3xl font-extrabold tracking-tight">
          {matches.length ? `${matches.length} possible match${matches.length > 1 ? "es" : ""}` : "No matches yet"}
        </h2>
        <p className="mt-2 text-ink-soft">
          {matches.length
            ? `Scored against every ${lost ? "found" : "lost"} report on description, photo, category, colour, distance and timing.`
            : `Nothing similar has been ${lost ? "found" : "reported lost"} yet. Check back soon.`}
        </p>
        <div className="mt-8 space-y-4">
          {matches.map((m) => <MatchCard key={m.item.id} match={m} />)}
        </div>
      </section>
    </div>
  );
}
