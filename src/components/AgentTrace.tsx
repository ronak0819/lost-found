const AGENT_COLOR: Record<string, string> = {
  Intake: "bg-cobalt",
  Matcher: "bg-hivis",
  Verifier: "bg-ink",
  Coordinator: "bg-sea",
  Notifier: "bg-ink-mute",
  Sweeper: "bg-ink-soft",
};

export default function AgentTrace({ steps, live = false }: { steps: { agent: string; action: string; detail: string; engine: string; ms?: number }[]; live?: boolean }) {
  return (
    <ol className="relative space-y-4 border-l-2 border-dashed border-ink/15 pl-6">
      {steps.map((s, i) => (
        <li key={i} className="relative">
          <span className={`absolute -left-[33px] top-1 h-4 w-4 rounded-full ring-4 ring-paper ${AGENT_COLOR[s.agent] ?? "bg-ink"} ${live && i === steps.length - 1 ? "pulse-dot" : ""}`} aria-hidden />
          <p className="text-sm">
            <span className="font-semibold">{s.agent} agent</span>
            <span className="text-ink-mute"> — {s.action}</span>
            {s.engine === "claude" && <span className="ml-2 rounded-full bg-cobalt-wash px-2 py-0.5 text-[11px] font-semibold text-cobalt-deep">Claude</span>}
            {s.engine === "heuristic" && <span className="ml-2 rounded-full bg-paper-deep px-2 py-0.5 text-[11px] font-semibold text-ink-soft">Rules engine</span>}
          </p>
          {s.detail && <p className="mt-0.5 text-sm text-ink-soft">{s.detail}</p>}
          {typeof s.ms === "number" && s.ms > 0 && <p className="mt-0.5 text-xs text-ink-mute">{s.ms < 1000 ? `${s.ms} ms` : `${(s.ms / 1000).toFixed(1)} s`}</p>}
        </li>
      ))}
    </ol>
  );
}
