export const CATEGORIES = [
  "Phone",
  "Electronics",
  "Wallet & Purse",
  "ID & Cards",
  "Keys",
  "Bags",
  "Clothing",
  "Books & Stationery",
  "Jewelry & Accessories",
  "Eyewear",
  "Water Bottle",
  "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

/** Campus zones. x/y are metres on a local grid, used for distance scoring and the map. */
export const LOCATIONS = [
  { id: "main-gate", name: "Main Gate", x: 40, y: 520 },
  { id: "admin", name: "Admin Building", x: 180, y: 430 },
  { id: "library", name: "Central Library", x: 330, y: 300 },
  { id: "student-center", name: "Student Center", x: 470, y: 380 },
  { id: "cafeteria", name: "Cafeteria", x: 560, y: 470 },
  { id: "lecture-halls", name: "Lecture Hall Complex", x: 420, y: 180 },
  { id: "engineering", name: "Engineering Block", x: 610, y: 150 },
  { id: "science", name: "Science Block", x: 250, y: 140 },
  { id: "auditorium", name: "Auditorium", x: 700, y: 330 },
  { id: "sports", name: "Sports Complex", x: 860, y: 470 },
  { id: "hostel-a", name: "Hostel A", x: 860, y: 140 },
  { id: "hostel-b", name: "Hostel B", x: 920, y: 280 },
  { id: "parking", name: "Parking Lot", x: 110, y: 270 },
  { id: "bus-stop", name: "Bus Stop", x: 60, y: 380 },
] as const;
export type LocationId = (typeof LOCATIONS)[number]["id"];

export const HELP_DESKS = [
  { id: "security", name: "Security Office, Main Gate", near: "main-gate" },
  { id: "library-desk", name: "Library Front Desk", near: "library" },
  { id: "sc-desk", name: "Student Center Help Desk", near: "student-center" },
  { id: "sports-desk", name: "Sports Complex Reception", near: "sports" },
];

export function locationById(id?: string | null) {
  return LOCATIONS.find((l) => l.id === id);
}

export function locationName(id?: string | null) {
  return locationById(id)?.name ?? "Unknown location";
}

export const CATEGORY_GLYPH: Record<string, string> = {
  Phone: "📱",
  Electronics: "🎧",
  "Wallet & Purse": "👛",
  "ID & Cards": "🪪",
  Keys: "🔑",
  Bags: "🎒",
  Clothing: "🧥",
  "Books & Stationery": "📚",
  "Jewelry & Accessories": "💍",
  Eyewear: "👓",
  "Water Bottle": "🧴",
  Other: "📦",
};

/** Categories whose photos are blurred in public listings. */
export const SENSITIVE_CATEGORIES = new Set(["ID & Cards", "Wallet & Purse"]);
