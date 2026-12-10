/**
 * Demo "agent" pipeline: Intake -> Matcher -> Notifier.
 * Plain TypeScript heuristics, so no API keys are needed.
 */
import { LOCATIONS } from "@/lib/constants";
import type { Item } from "./store";

const STOP = new Set("a an the and or of to in on at for with my is was it its this that i me near from by have has had lost found left some one very small big".split(" "));
const SYN: Record<string, string> = {
  mobile: "phone", cellphone: "phone", smartphone: "phone", iphone: "phone",
  purse: "wallet", airpods: "earbuds", earphones: "earbuds", headphones: "earbuds",
  backpack: "bag", rucksack: "bag", handbag: "bag", spectacles: "glasses", sunglasses: "glasses",
  flask: "bottle", key: "keys", keychain: "keys", hoodie: "jacket", sweater: "jacket", textbook: "book",
};
const tokens = (t: string) =>
  String(t || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => SYN[w] || SYN[w.replace(/s$/, "")] || w.replace(/(es|s)$/, ""));

function textSimilarity(a: string, b: string) {
  const ta = new Set(tokens(a)), tb = new Set(tokens(b));
  if (!ta.size || !tb.size) return 0;
  let shared = 0;
  ta.forEach((w) => tb.has(w) && shared++);
  return shared / Math.sqrt(ta.size * tb.size); // cosine on binary word vectors
}

const FAMILY: Record<string, string> = { black: "black", grey: "grey", gray: "grey", silver: "grey", white: "white", red: "red", maroon: "red", pink: "pink", orange: "orange", yellow: "yellow", gold: "yellow", green: "green", blue: "blue", navy: "blue", purple: "purple", brown: "brown", tan: "brown", beige: "brown" };
const family = (c: string) => { const w = tokens(c).find((x) => FAMILY[x]); return w ? FAMILY[w] : null; };
function colorScore(a: string, b: string) {
  const fa = family(a), fb = family(b);
  if (!fa || !fb) return 0.5;
  return fa === fb ? 1 : 0.1;
}

const RELATED: Record<string, number> = { "Phone|Electronics": 0.6, "Wallet & Purse|ID & Cards": 0.55, "Wallet & Purse|Bags": 0.3 };
function categoryScore(a: string, b: string) {
  if (a === b) return 1;
  if (a === "Other" || b === "Other") return 0.35;
  return RELATED[`${a}|${b}`] || RELATED[`${b}|${a}`] || 0;
}

export function distance(a: string, b: string) {
  const la = LOCATIONS.find((l) => l.id === a), lb = LOCATIONS.find((l) => l.id === b);
  return la && lb ? Math.hypot(la.x - lb.x, la.y - lb.y) : 400;
}
const locationScore = (a: string, b: string) => Math.exp(-distance(a, b) / 320);

function timeScore(lostDate: string, foundDate: string) {
  const days = (new Date(foundDate).getTime() - new Date(lostDate).getTime()) / 86_400_000;
  if (days < -1) return 0.1; // can't be found long before it was lost
  return Math.exp(-Math.max(0, days) / 6);
}

function imageScore(a: Item["imageFeatures"], b: Item["imageFeatures"]) {
  if (!a?.hist || !b?.hist) return null;
  let inter = 0;
  for (let i = 0; i < a.hist.length; i++) inter += Math.min(a.hist[i], b.hist[i] || 0);
  return Math.min(1, inter);
}

const WEIGHTS = { text: 0.3, image: 0.2, category: 0.15, color: 0.1, location: 0.12, time: 0.13 };
const THRESHOLD = 0.4;
type Breakdown = Record<keyof typeof WEIGHTS, number | null>;

function score(lost: Item, found: Item) {
  const breakdown: Breakdown = {
    text: textSimilarity(`${lost.title} ${lost.description} ${lost.brand}`, `${found.title} ${found.description} ${found.brand}`),
    image: imageScore(lost.imageFeatures, found.imageFeatures),
    category: categoryScore(lost.category, found.category),
    color: colorScore(lost.color, found.color),
    location: locationScore(lost.location, found.location),
    time: timeScore(lost.date, found.date),
  };
  let total = 0, weight = 0;
  (Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).forEach((k) => {
    const v = breakdown[k];
    if (v === null) return;
    total += WEIGHTS[k] * v;
    weight += WEIGHTS[k];
    breakdown[k] = Math.round(v * 100) / 100;
  });
  let s = total / weight;
  if (breakdown.category === 0) s *= 0.5;

  const reasons: string[] = [];
  if (breakdown.category === 1) reasons.push(`Same category (${lost.category})`);
  if (breakdown.color === 1) reasons.push(`Colour matches (${lost.color})`);
  if (lost.brand && found.brand && lost.brand.toLowerCase() === found.brand.toLowerCase()) reasons.push(`Same brand (${lost.brand})`);
  const d = distance(lost.location, found.location);
  if (d < 1) reasons.push("Same place");
  else if (d < 250) reasons.push(`Found ${Math.round(d)} m away`);
  if ((breakdown.text ?? 0) > 0.3) reasons.push("Descriptions share key details");
  return { score: Math.round(s * 100) / 100, breakdown, reasons };
}

/** Ranked matches for an item against reports of the opposite type. */
export function findMatches(item: Item, all: Item[]) {
  return all
    .filter((o) => o.type !== item.type && o.id !== item.id)
    .map((o) => ({ item: o, ...score(item.type === "lost" ? item : o, item.type === "lost" ? o : item) }))
    .filter((m) => m.score >= THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
}

const CATEGORY_WORDS: [string, string[]][] = [
  ["Phone", ["phone", "samsung", "pixel", "oneplus", "redmi"]],
  ["Electronics", ["laptop", "earbuds", "charger", "tablet", "watch", "camera"]],
  ["Wallet & Purse", ["wallet"]],
  ["ID & Cards", ["card", "id", "passport", "license"]],
  ["Keys", ["keys"]],
  ["Bags", ["bag"]],
  ["Clothing", ["jacket", "cap", "scarf", "shirt", "umbrella"]],
  ["Books & Stationery", ["book", "notebook", "pen", "diary"]],
  ["Eyewear", ["glasses"]],
  ["Water Bottle", ["bottle"]],
];

/** Intake: fill in anything the reporter left blank. */
export function intake(input: { title: string; description: string; category?: string; color: string }) {
  const text = `${input.title} ${input.description}`;
  const t = new Set(tokens(text));
  const category = input.category || (CATEGORY_WORDS.find(([, ws]) => ws.some((w) => t.has(w))) || ["Other"])[0];
  const fam = family(text);
  const color = input.color || (fam ? fam[0].toUpperCase() + fam.slice(1) : "");
  const title = input.title || `${color} ${category}`.trim();
  return { title, category, color };
}
