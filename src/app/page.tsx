"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import HeroThread from "@/components/HeroThread";
import ItemTag from "@/components/ItemTag";
import { api } from "@/components/api";
import BackendDown from "@/components/BackendDown";

const STEPS = [
  { name: "Intake", body: "Reads your report and photo, and fills in the category and colour if you left them out." },
  { name: "Matcher", body: "Scores every report of the opposite kind on description, photo colours, category, distance and timing." },
  { name: "Notifier", body: "Flags strong matches so both people can follow up." },
];

export default function Home() {
  const [stats, setStats] = useState<{ lost: number; found: number } | null>(null);
  const [recent, setRecent] = useState<any[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/stats").then(setStats).catch(() => {});
    api<{ items: any[] }>("/api/items?type=found")
      .then((r) => setRecent(r.items.slice(0, 4)))
      .catch((e) => setError(e.message));
  }, []);

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-12 md:grid-cols-[1.05fr_1fr] md:pt-20">
        <div>
          <h1 className="font-display text-[clamp(2.6rem,6vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
            Lost it on campus? Someone has probably found it.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ink-soft">
            Reclaim ties lost reports to found ones. It compares descriptions, photos, places and times, and shows
            you exactly why two reports look like the same item.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/report?type=lost" className="btn-lost !px-6 !py-3 !text-base">I lost something</Link>
            <Link href="/report?type=found" className="btn-found !px-6 !py-3 !text-base">I found something</Link>
          </div>
          {stats && (
            <p className="mt-8 text-sm text-ink-mute">{stats.found} found and {stats.lost} lost reports on the board right now</p>
          )}
        </div>
        <HeroThread />
      </section>

      <section className="border-y border-ink/10 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="max-w-xl font-display text-3xl font-extrabold tracking-tight md:text-4xl">What happens when you report</h2>
          <p className="mt-3 max-w-xl text-ink-soft">Each report runs through three steps on the backend. You see every step, with the reasoning, right after you submit.</p>
          <ol className="mt-10 grid gap-x-10 gap-y-10 md:grid-cols-3">
            {STEPS.map((a, i) => (
              <li key={a.name}>
                <span className="font-display text-5xl font-extrabold text-paper-deep">{i + 1}</span>
                <h3 className="mt-1 font-display text-xl font-bold">{a.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{a.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight">Recently found</h2>
            <p className="mt-2 text-ink-soft">Recognise something? Open it to see the details.</p>
          </div>
          <Link href="/browse" className="btn-ghost">Browse all reports</Link>
        </div>
        {error && <BackendDown message={error} />}
        {!error && recent === null && <p className="mt-8 text-ink-mute">Loading reports from the API…</p>}
        {recent && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((it) => <ItemTag key={it.id} item={it} href={`/items/${it.id}`} />)}
          </div>
        )}
      </section>
    </>
  );
}
