/**
 * The whole backend in one route handler: /api/health, /api/stats, /api/items, /api/items/:id.
 * Keeping it in one handler means one serverless function on Vercel, so every
 * request sees the same in-memory data while that instance is warm.
 */
import { NextResponse } from "next/server";
import { LOCATIONS } from "@/lib/constants";
import { items, newId, type Item } from "@/server/store";
import { findMatches, intake } from "@/server/matcher";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
const locationName = (id: string) => LOCATIONS.find((l) => l.id === id)?.name ?? "Unknown";
const present = ({ imageFeatures, ...it }: Item) => ({ ...it, locationName: locationName(it.location) });

type Ctx = { params: { path?: string[] } };

export async function GET(req: Request, { params }: Ctx) {
  const [resource, id] = params.path ?? [];

  if (resource === "health")
    return json({ status: "ok", time: new Date().toISOString(), environment: process.env.VERCEL ? "vercel" : "local", items: items.length });

  if (resource === "stats")
    return json({ lost: items.filter((i) => i.type === "lost").length, found: items.filter((i) => i.type === "found").length });

  if (resource === "items" && id) {
    const item = items.find((i) => i.id === id);
    if (!item) return json({ error: "This report doesn't exist (the demo store resets on redeploy)." }, 404);
    return json({ item: present(item), matches: findMatches(item, items).map((m) => ({ ...m, item: present(m.item) })) });
  }

  if (resource === "items") {
    const url = new URL(req.url);
    const type = url.searchParams.get("type");
    const category = url.searchParams.get("category");
    const q = url.searchParams.get("q")?.toLowerCase();
    let list = items;
    if (type === "lost" || type === "found") list = list.filter((i) => i.type === type);
    if (category) list = list.filter((i) => i.category === category);
    if (q) list = list.filter((i) => `${i.title} ${i.description} ${i.brand} ${i.color} ${locationName(i.location)}`.toLowerCase().includes(q));
    return json({ items: [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(present) });
  }

  return json({ error: "Not found" }, 404);
}

export async function POST(req: Request, { params }: Ctx) {
  if ((params.path ?? [])[0] !== "items") return json({ error: "Not found" }, 404);
  const t0 = Date.now();
  const b = await req.json().catch(() => ({}));
  if (b.type !== "lost" && b.type !== "found") return json({ error: "Choose whether you lost or found the item." }, 400);
  if (!String(b.description || "").trim() && !b.image) return json({ error: "Add a description or a photo so we can match it." }, 400);
  if (!LOCATIONS.some((l) => l.id === b.location)) return json({ error: "Pick where it happened." }, 400);
  if (!b.date || isNaN(new Date(b.date).getTime())) return json({ error: "Add when it happened." }, 400);
  if (b.image && String(b.image).length > 3_000_000) return json({ error: "That photo is too large. Try a smaller one." }, 400);

  const trace = [];
  const filled = intake({ title: String(b.title || "").trim(), description: String(b.description || ""), category: b.category, color: String(b.color || "").trim() });
  trace.push({ agent: "Intake", action: "Read the report", detail: `Category: ${filled.category}${filled.color ? `, colour: ${filled.color}` : ""}${b.image ? ", photo attached and fingerprinted" : ""}.`, ms: Date.now() - t0 });

  const item: Item = {
    id: newId(),
    type: b.type,
    title: filled.title.slice(0, 120),
    description: String(b.description || "").slice(0, 1500),
    category: filled.category,
    color: filled.color,
    brand: String(b.brand || "").slice(0, 40),
    location: b.location,
    date: new Date(b.date).toISOString(),
    image: b.image || null,
    imageFeatures: b.imageFeatures || null,
    createdAt: new Date().toISOString(),
  };
  items.push(item);

  const t1 = Date.now();
  const matches = findMatches(item, items);
  const opposite = item.type === "lost" ? "found" : "lost";
  const checked = items.filter((i) => i.type === opposite).length;
  trace.push({
    agent: "Matcher",
    action: "Compared with every report",
    detail: matches.length
      ? `Checked ${checked} ${opposite} reports. Best match: “${matches[0].item.title}” at ${Math.round(matches[0].score * 100)}%.`
      : `Checked ${checked} ${opposite} reports. Nothing close yet.`,
    ms: Date.now() - t1,
  });
  trace.push({
    agent: "Notifier",
    action: matches.length ? "Alerted the other person" : "Watching for new reports",
    detail: matches.length ? `${matches.length} possible match(es) flagged for follow-up.` : "You'll be matched as soon as a similar report comes in.",
    ms: 0,
  });

  return json({ item: present(item), matches: matches.map((m) => ({ ...m, item: present(m.item) })), trace }, 201);
}
