"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "./api";

export default function Nav() {
  const path = usePathname();
  const [backend, setBackend] = useState<"checking" | "up" | "down">("checking");
  const [env, setEnv] = useState("");

  useEffect(() => {
    api<{ environment: string }>("/api/health")
      .then((h) => { setBackend("up"); setEnv(h.environment); })
      .catch(() => setBackend("down"));
  }, []);

  const link = (href: string, label: string) => (
    <Link href={href} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${path === href ? "bg-ink text-paper" : "text-ink-soft hover:text-ink"}`}>
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-2 px-5 py-3" aria-label="Main">
        <Link href="/" className="mr-3 flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
          <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
            <path d="M5 1h16l4 4v20H1V5z" fill="#F5A524" />
            <circle cx="13" cy="6" r="2.2" fill="#EEF1F4" />
            <path d="M8 15.5l3.2 3.2L18 12" stroke="#14213D" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Reclaim
        </Link>
        <div className="hidden items-center gap-1 sm:flex">{link("/browse", "Browse reports")}</div>
        <div className="ml-auto flex items-center gap-3">
          <span
            title="Status of this app's API routes"
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium md:inline-flex ${backend === "up" ? "border-sea/30 text-sea-deep" : backend === "down" ? "border-alarm/30 text-alarm" : "border-ink/15 text-ink-mute"}`}
          >
            <span className={`h-2 w-2 rounded-full ${backend === "up" ? "bg-sea" : backend === "down" ? "bg-alarm" : "bg-ink-mute pulse-dot"}`} aria-hidden />
            {backend === "up" ? `API connected${env ? ` · ${env}` : ""}` : backend === "down" ? "API unreachable" : "Checking API"}
          </span>
          <Link href="/report?type=lost" className="btn-lost !py-2">I lost something</Link>
          <Link href="/report?type=found" className="btn-found hidden !py-2 sm:inline-flex">I found something</Link>
        </div>
      </nav>
    </header>
  );
}
