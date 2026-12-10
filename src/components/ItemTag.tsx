import Link from "next/link";
import { CATEGORY_GLYPH } from "@/lib/constants";
import { timeAgo } from "./api";

export default function ItemTag({ item, href, extra }: { item: any; href?: string; extra?: React.ReactNode }) {
  const lost = item.type === "lost";
  const body = (
    <article className={`tag h-full bg-white pt-8 shadow-tag ring-1 ring-ink/5 transition-transform ${href ? "group-hover:-translate-y-0.5" : ""}`}>
      <span className="tag-hole" aria-hidden />
      <div className={`absolute inset-x-0 top-0 h-1.5 ${lost ? "bg-hivis" : "bg-sea"}`} aria-hidden />
      <div className="relative mx-4 aspect-[4/3] overflow-hidden rounded-xl bg-paper-deep">
        {item.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-5xl" aria-hidden>{CATEGORY_GLYPH[item.category] ?? "📦"}</div>
        )}
        <span className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-bold ${lost ? "bg-hivis text-ink" : "bg-sea text-white"}`}>
          {lost ? "Lost" : "Found"}
        </span>
      </div>
      <div className="px-4 pb-4 pt-3">
        <h3 className="font-display text-lg font-bold leading-snug">{item.title}</h3>
        <p className="mt-1 text-sm text-ink-soft">
          {item.locationName} · {timeAgo(item.date)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="chip">{item.category}</span>
          {item.color && <span className="chip">{item.color}</span>}
        </div>
        {extra}
      </div>
    </article>
  );
  return href ? <Link href={href} className="group block h-full">{body}</Link> : body;
}
