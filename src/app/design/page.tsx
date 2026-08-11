"use client";

import { useEffect, useState } from "react";
import {
  BedDouble,
  BookOpen,
  Car,
  ChevronLeft,
  ChevronRight,
  Church,
  Coffee,
  Dumbbell,
  Flame,
  GraduationCap,
  Heart,
  Languages,
  Minus,
  Plus,
  Radio,
  Settings,
  ShowerHead,
  Target,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";

type AccentKey = "amber" | "green-tactical" | "green-phosphor";

const ACCENTS: { key: AccentKey; label: string; attr: string | null }[] = [
  { key: "amber", label: "AMBER", attr: null },
  { key: "green-tactical", label: "VERDE TACTIC", attr: "green-tactical" },
  { key: "green-phosphor", label: "VERDE FOSFOR", attr: "green-phosphor" },
];

type BlockType =
  | "COMMUTE"
  | "GYM"
  | "HYGIENE"
  | "FAITH"
  | "MONEY"
  | "SCHOOL"
  | "DEEP_WORK"
  | "PARTNER"
  | "MINISTRY"
  | "MEAL"
  | "FREE_TIME"
  | "READING"
  | "SLEEP";

const BLOCK_ICON: Record<BlockType, typeof Car> = {
  COMMUTE: Car,
  GYM: Dumbbell,
  HYGIENE: ShowerHead,
  FAITH: BookOpen,
  MONEY: TrendingUp,
  SCHOOL: GraduationCap,
  DEEP_WORK: Languages,
  PARTNER: Heart,
  MINISTRY: Church,
  MEAL: UtensilsCrossed,
  FREE_TIME: Coffee,
  READING: BookOpen,
  SLEEP: BedDouble,
};

type Block = {
  start: string;
  end: string;
  label: string;
  type: BlockType;
};

const BLOCKS: Block[] = [
  { start: "04:00", end: "04:15", label: "Drum spre sală", type: "COMMUTE" },
  { start: "04:15", end: "05:45", label: "Sală — Spate + Biceps", type: "GYM" },
  { start: "05:45", end: "06:15", label: "Duș, îmbrăcat, mâncare", type: "HYGIENE" },
  { start: "06:15", end: "07:00", label: "Drum spre SMU", type: "COMMUTE" },
  { start: "07:00", end: "07:20", label: "Biblie", type: "FAITH" },
  { start: "07:20", end: "09:00", label: "Bloc bani — AI automation", type: "MONEY" },
  { start: "09:00", end: "13:00", label: "Facultate", type: "SCHOOL" },
  { start: "13:00", end: "15:00", label: "Deep work — Dicționar grec", type: "DEEP_WORK" },
  { start: "15:00", end: "16:00", label: "Prietena", type: "PARTNER" },
  { start: "16:00", end: "18:00", label: "Bloc teologic", type: "MINISTRY" },
  { start: "18:00", end: "18:45", label: "Navetă spre casă", type: "COMMUTE" },
  { start: "18:45", end: "19:45", label: "Masa serioasă a zilei", type: "MEAL" },
  { start: "19:45", end: "20:45", label: "Timp liber, familie", type: "FREE_TIME" },
  { start: "20:45", end: "21:00", label: "Citit ușor, fără ecrane", type: "READING" },
  { start: "21:00", end: "21:00", label: "Culcare", type: "SLEEP" },
];

// Demo reference time so the timeline shows a mix of done / active / pending.
const DEMO_NOW_MIN = 13 * 60 + 20;

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

const EXERCISES = [
  { name: "Lat pulldown priză largă", target: "4×8-10", lastKg: 42, lastReps: 9 },
  { name: "Ramat cablu șezând", target: "3×10", lastKg: 55, lastReps: 10 },
  { name: "Ramat gantera un braț", target: "3×10", lastKg: 24, lastReps: 10 },
  { name: "Pullover cablu", target: "2×12", lastKg: 18, lastReps: 12 },
  { name: "Flexii biceps", target: "2×12", lastKg: 14, lastReps: 12 },
];

const GOALS = [
  "Trimite 5 mesaje outreach — AI automation",
  "Termină secțiunea 3 din dicționarul grec",
  "Revizuiește notițe — curs anatomie",
];

const SPARK = [32, 34, 34, 36, 38, 38, 40, 42];
const HEAT = [1, 1, 1, 1, 1, 1, 1]; // last 7 days, 1 = zi ținută

function Sparkline({ data }: { data: number[] }) {
  const w = 120;
  const h = 32;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const lastX = w;
  const lastY = h - ((data[data.length - 1] - min) / range) * h;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-8" preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="1.5" />
      <circle cx={lastX} cy={lastY} r="2" fill="var(--accent)" />
    </svg>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-3">
      <h2 className="text-[11px] font-semibold tracking-[0.18em] text-ink-dim uppercase">
        {children}
      </h2>
      <div className="scanline flex-1" />
    </div>
  );
}

function Tile({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof Flame;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-line bg-bg-raised p-3 flex flex-col gap-2 min-w-0">
      <div className="flex items-center gap-1.5 text-ink-dim">
        <Icon className="size-3.5" strokeWidth={2} />
        <span className="text-[10px] font-semibold tracking-[0.14em] uppercase">
          {label}
        </span>
      </div>
      {children}
    </div>
  );
}

export default function DesignMockupPage() {
  const [accent, setAccent] = useState<AccentKey>("amber");
  const [goals, setGoals] = useState(GOALS.map((text) => ({ text, done: false })));
  const [outreach, setOutreach] = useState(3);
  const outreachTarget = 5;
  const [now, setNow] = useState<Date | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const [completed, setCompleted] = useState<Set<number>>(
    new Set(BLOCKS.map((b, i) => i).filter((i) => toMin(BLOCKS[i].end) <= DEMO_NOW_MIN))
  );

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const accentAttr = ACCENTS.find((a) => a.key === accent)?.attr ?? undefined;

  function toggleBlock(i: number) {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
    setFlash(i);
    window.setTimeout(() => setFlash(null), 420);
  }

  function toggleGoal(i: number) {
    setGoals((prev) =>
      prev.map((g, idx) => (idx === i ? { ...g, done: !g.done } : g))
    );
  }

  return (
    <div data-accent={accentAttr} className="min-h-dvh grid-backplate">
      <div className="mx-auto max-w-2xl min-h-dvh border-x border-line bg-bg/95">
        {/* Mockup-only controls */}
        <div className="border-b border-line-strong bg-bg-inset px-4 py-2.5 flex items-center justify-between gap-3">
          <span className="text-[10px] tracking-[0.14em] text-ink-faint uppercase">
            Mostră design — necomis în app
          </span>
          <div className="flex items-center gap-1">
            {ACCENTS.map((a) => (
              <button
                key={a.key}
                onClick={() => setAccent(a.key)}
                className={`px-2 py-1 text-[10px] font-semibold tracking-[0.1em] border transition-colors ${
                  accent === a.key
                    ? "border-accent text-accent"
                    : "border-line text-ink-faint hover:text-ink-dim"
                }`}
              >
                {a.label}
                {a.key === "amber" ? " ★" : ""}
              </button>
            ))}
          </div>
        </div>

        {/* Top bar */}
        <header className="flex items-center justify-between px-4 py-4 border-b border-line">
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full bg-accent glow-ring" />
            <span className="font-sans font-bold tracking-[0.22em] text-sm">
              PROGRAM
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-ink-dim">
              <Radio className="size-3.5" strokeWidth={2} />
              <span className="font-mono text-[11px] tabular-nums">
                {now
                  ? now.toLocaleTimeString("ro-RO", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })
                  : "--:--:--"}
              </span>
            </div>
            <button aria-label="Setări" className="text-ink-dim hover:text-ink">
              <Settings className="size-4" strokeWidth={2} />
            </button>
          </div>
        </header>

        <main className="px-4 py-5 flex flex-col gap-8">
          {/* Day nav */}
          <div className="flex items-center justify-between">
            <button
              aria-label="Ziua anterioară"
              className="size-8 flex items-center justify-center border border-line text-ink-dim hover:border-line-strong hover:text-ink"
            >
              <ChevronLeft className="size-4" />
            </button>
            <div className="text-center">
              <div className="font-mono text-2xl font-semibold tracking-wide tabular-nums">
                MAR · 12
              </div>
              <div className="text-[11px] tracking-[0.16em] text-accent uppercase mt-0.5">
                Zi de școală · Spate + Biceps
              </div>
            </div>
            <button
              aria-label="Ziua următoare"
              className="size-8 flex items-center justify-center border border-line text-ink-dim hover:border-line-strong hover:text-ink"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Instruments */}
          <div className="grid grid-cols-3 gap-2.5">
            <Tile icon={Flame} label="Streak">
              <div className="font-mono text-3xl font-bold leading-none tabular-nums">
                14
              </div>
              <div className="text-[10px] text-ink-faint">zile la rând</div>
            </Tile>

            <Tile icon={Target} label="Outreach">
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-3xl font-bold leading-none tabular-nums text-accent glow-text">
                  {outreach}
                </span>
                <span className="font-mono text-sm text-ink-faint">
                  /{outreachTarget}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <button
                  onClick={() => setOutreach((v) => Math.max(0, v - 1))}
                  className="size-5 flex items-center justify-center border border-line text-ink-dim hover:text-ink"
                  aria-label="Scade"
                >
                  <Minus className="size-3" />
                </button>
                <div className="flex-1 h-1.5 bg-bg-inset border border-line overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all"
                    style={{
                      width: `${Math.min(100, (outreach / outreachTarget) * 100)}%`,
                    }}
                  />
                </div>
                <button
                  onClick={() => setOutreach((v) => v + 1)}
                  className="size-5 flex items-center justify-center border border-line text-ink-dim hover:text-ink"
                  aria-label="Crește"
                >
                  <Plus className="size-3" />
                </button>
              </div>
            </Tile>

            <Tile icon={Dumbbell} label="Spate — 8 ședințe">
              <Sparkline data={SPARK} />
              <div className="text-[10px] text-ink-faint">
                <span className="text-ink-dim font-mono">42kg</span> ultima
              </div>
            </Tile>
          </div>

          {/* Goals */}
          <section>
            <SectionLabel>Obiective azi</SectionLabel>
            <div className="flex flex-col gap-1.5">
              {goals.map((g, i) => (
                <button
                  key={i}
                  onClick={() => toggleGoal(i)}
                  className="flex items-center gap-3 border border-line bg-bg-raised px-3 py-2.5 text-left hover:border-line-strong"
                >
                  <span
                    className={`shrink-0 size-4 border flex items-center justify-center ${
                      g.done ? "border-accent bg-accent" : "border-line-strong"
                    }`}
                  >
                    {g.done && (
                      <svg viewBox="0 0 10 10" className="size-2.5">
                        <path
                          d="M1 5l2.5 2.5L9 2"
                          stroke="var(--accent-ink)"
                          strokeWidth="1.6"
                          fill="none"
                        />
                      </svg>
                    )}
                  </span>
                  <span
                    className={`text-sm ${
                      g.done ? "text-ink-faint" : "text-ink"
                    }`}
                  >
                    {g.text}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* Timeline */}
          <section>
            <SectionLabel>Program</SectionLabel>
            <div className="flex flex-col gap-1">
              {BLOCKS.map((b, i) => {
                const Icon = BLOCK_ICON[b.type];
                const isDone = completed.has(i);
                const isActive =
                  !isDone &&
                  toMin(b.start) <= DEMO_NOW_MIN &&
                  DEMO_NOW_MIN < toMin(b.end || b.start);
                return (
                  <button
                    key={i}
                    onClick={() => toggleBlock(i)}
                    className={`flex items-center gap-3 px-3 py-2.5 border text-left transition-colors ${
                      isActive
                        ? "border-accent glow-ring bg-bg-raised"
                        : "border-line bg-bg-raised hover:border-line-strong"
                    } ${flash === i ? "lock-in-flash" : ""}`}
                  >
                    <span className="font-mono text-[11px] text-ink-dim tabular-nums w-[92px] shrink-0">
                      {b.start}
                      {b.end !== b.start ? `–${b.end}` : ""}
                    </span>
                    <span
                      className={`size-6 shrink-0 flex items-center justify-center border ${
                        isDone
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-line-strong text-ink-dim"
                      }`}
                    >
                      <Icon className="size-3.5" strokeWidth={2} />
                    </span>
                    <span
                      className={`text-sm flex-1 min-w-0 truncate ${
                        isDone ? "text-ink-faint" : "text-ink"
                      }`}
                    >
                      {b.label}
                    </span>
                    {isActive && (
                      <span className="text-[10px] font-semibold tracking-[0.12em] text-accent uppercase shrink-0">
                        Acum
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Gym tracking */}
          <section>
            <SectionLabel>Sală azi — Spate + Biceps</SectionLabel>
            <div className="flex flex-col gap-1">
              {EXERCISES.map((ex, i) => (
                <div
                  key={i}
                  className="border border-line bg-bg-raised px-3 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm truncate">{ex.name}</div>
                    <div className="text-[10px] text-ink-faint mt-0.5">
                      țintă {ex.target}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[9px] tracking-[0.1em] text-ink-faint uppercase">
                      ultima dată
                    </div>
                    <div className="font-mono text-sm font-semibold tabular-nums">
                      {ex.lastKg}
                      <span className="text-ink-faint">kg × </span>
                      {ex.lastReps}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Stats teaser */}
          <section>
            <SectionLabel>Statistici</SectionLabel>
            <div className="grid grid-cols-2 gap-2.5">
              <Tile icon={Flame} label="Ultimele 7 zile">
                <div className="flex items-center gap-1">
                  {HEAT.map((v, i) => (
                    <span
                      key={i}
                      className={`h-6 flex-1 border ${
                        v ? "bg-accent border-accent" : "border-line"
                      }`}
                    />
                  ))}
                </div>
              </Tile>
              <Tile icon={TrendingUp} label="Outreach săpt.">
                <div className="font-mono text-2xl font-bold tabular-nums">27</div>
                <div className="text-[10px] text-ink-faint">mesaje / 35 țintă</div>
              </Tile>
            </div>
          </section>
        </main>

        <footer className="border-t border-line px-4 py-3 flex items-center justify-between">
          <span className="text-[10px] tracking-[0.12em] text-ink-faint uppercase">
            Sincronizat · Neon Postgres
          </span>
          <span className="size-1.5 rounded-full bg-accent" />
        </footer>
      </div>
    </div>
  );
}
