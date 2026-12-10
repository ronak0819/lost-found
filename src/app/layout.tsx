import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", weight: ["400", "600", "700", "800"] });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Reclaim — lost & found that finds things",
  description: "Report a lost or found item and get matched with similar reports by place, time, description and photo.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen">
        <Nav />
        <main>{children}</main>
        <footer className="mx-auto mt-24 max-w-6xl px-5 pb-10 text-sm text-ink-mute">
          Reclaim demo · one Next.js app: pages and API routes deployed together on Vercel.
        </footer>
      </body>
    </html>
  );
}
