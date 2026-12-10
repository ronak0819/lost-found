import Link from "next/link";
import ScoreBars, { ScoreRing } from "./ScoreBars";
import { CATEGORY_GLYPH } from "@/lib/constants";
import { timeAgo } from "./api";

export default function MatchCard({ match }: { match: any }) {
  const it = match.item;
  return (
    <article className="panel overflow-hidden">
      <div className="flex gap-4 p-5">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-paper-deep">
          {it.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={it.image} alt={it.title} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-3xl" aria-hidden>{CATEGORY_GLYPH[it.category] ?? "📦"}</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-bold ${it.type === "found" ? "text-sea-deep" : "text-hivis-deep"}`}>{it.type === "found" ? "Found" : "Lost"} · {it.locationName} · {timeAgo(it.date)}</p>
          <Link href={`/items/${it.id}`} className="mt-0.5 block font-display text-lg font-bold leading-snug hover:underline">{it.title}</Link>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {match.reasons.map((r: string) => <li key={r} className="chip">{r}</li>)}
          </ul>
        </div>
        <ScoreRing value={match.score} />
      </div>
      <div className="border-t border-ink/10 bg-paper/60 px-5 py-4">
        <ScoreBars breakdown={match.breakdown} />
      </div>
    </article>
  );
}
