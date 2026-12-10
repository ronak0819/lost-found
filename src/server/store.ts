/**
 * In-memory "database" for the demo. Data resets when the server restarts
 * (on Vercel: whenever a new serverless instance starts).
 */
import crypto from "crypto";

export interface Item {
  id: string;
  type: "lost" | "found";
  title: string;
  description: string;
  category: string;
  color: string;
  brand: string;
  location: string;
  date: string;
  image: string | null;
  imageFeatures: { hist: number[]; ahash?: string } | null;
  createdAt: string;
}

export const newId = () => crypto.randomBytes(6).toString("hex");
const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

// Sample reports so the demo has something to match against right away.
const SEED: Omit<Item, "id" | "image" | "imageFeatures" | "createdAt">[] = [
  { type: "found", title: "Black Samsung Galaxy phone in blue case", description: "Black Samsung smartphone, cracked top-left corner, blue silicone case with a small cat sticker. Left on a desk.", category: "Phone", color: "Black", brand: "Samsung", location: "library", date: ago(20) },
  { type: "found", title: "Brown leather wallet", description: "Brown leather bi-fold wallet with worn edges, found under a table.", category: "Wallet & Purse", color: "Brown", brand: "", location: "cafeteria", date: ago(40) },
  { type: "found", title: "Keys with red Spider-Man keychain", description: "Three silver keys on a ring with a red Spider-Man rubber keychain.", category: "Keys", color: "Silver", brand: "", location: "parking", date: ago(55) },
  { type: "found", title: "Blue Milton steel water bottle", description: "Navy blue Milton stainless steel bottle, 750ml, dent near the bottom, NASA sticker.", category: "Water Bottle", color: "Blue", brand: "Milton", location: "sports", date: ago(26) },
  { type: "found", title: "Black JBL earbuds case", description: "Black JBL wireless earbuds charging case with both earbuds inside.", category: "Electronics", color: "Black", brand: "JBL", location: "lecture-halls", date: ago(8) },
  { type: "found", title: "Grey H&M hoodie", description: "Grey zip hoodie, size M, paint stain on the right sleeve.", category: "Clothing", color: "Grey", brand: "H&M", location: "auditorium", date: ago(70) },
  { type: "found", title: "Calculus textbook with sticky notes", description: "Thomas' Calculus textbook full of yellow sticky notes, cover slightly torn.", category: "Books & Stationery", color: "White", brand: "", location: "science", date: ago(30) },
  { type: "found", title: "Student ID card on green lanyard", description: "College student ID card on a green lanyard.", category: "ID & Cards", color: "Green", brand: "", location: "engineering", date: ago(5) },
  { type: "lost", title: "White AirPods Pro", description: "White Apple AirPods Pro in their charging case, lost around the student center.", category: "Electronics", color: "White", brand: "Apple", location: "student-center", date: ago(12) },
  { type: "lost", title: "Red umbrella", description: "Foldable red umbrella with a wooden handle.", category: "Other", color: "Red", brand: "", location: "main-gate", date: ago(50) },
];

// Keep one copy across hot reloads in development.
const g = globalThis as unknown as { __reclaimItems?: Item[] };
export const items: Item[] = (g.__reclaimItems ??= SEED.map((s) => ({ id: newId(), image: null, imageFeatures: null, createdAt: s.date, ...s })));
