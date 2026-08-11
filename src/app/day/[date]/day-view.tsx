"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  BedDouble,
  BookOpen,
  Car,
  ChevronLeft,
  ChevronRight,
  Church,
  Coffee,
  Dumbbell,
  GraduationCap,
  Heart,
  Languages,
  LogOut,
  Minus,
  Plus,
  Radio,
  ShowerHead,
  Target,
  Trash2,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";
import type { BlockType, WorkoutDayType } from "@/generated/prisma/client";
import { logoutAction } from "@/app/actions";
import {
  addTaskAction,
  adjustOutreachAction,
  deleteExerciseLogAction,
  deleteTaskAction,
  logExerciseSetAction,
  toggleBlockAction,
  toggleGoalAction,
  toggleTaskAction,
  updateGoalTextAction,
  updateNotesAction,
} from "./actions";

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
  CUSTOM: Target,
};

const WORKOUT_LABEL: Record<WorkoutDayType, string> = {
  PUSH: "Împinge",
  BACK_BICEPS: "Spate + Biceps",
  LEGS: "Picioare",
  REST: "Recuperare",
};

function toMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

type Block = {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  type: BlockType;
  completed: boolean;
};
type Goal = { id: string; text: string; done: boolean; order: number };
type TaskItem = { id: string; title: string; done: boolean };
type ExerciseRow = {
  id: string;
  name: string;
  targetSets: number;
  targetReps: string;
  lastKg: number | null;
  lastReps: number | null;
};
type TodaysLog = {
  id: string;
  exerciseTemplateId: string | null;
  exerciseName: string;
  weightKg: number;
  reps: number;
  setNumber: number;
};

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

export default function DayView({
  dateStr,
  prevDate,
  nextDate,
  todayDate,
  templateName,
  workoutDayType,
  dayInstanceId,
  outreachCount,
  outreachTarget,
  notes,
  blocks,
  goals,
  tasks,
  exercises,
  todaysLogs,
}: {
  dateStr: string;
  prevDate: string;
  nextDate: string;
  todayDate: string;
  templateName: string;
  workoutDayType: WorkoutDayType;
  dayInstanceId: string;
  outreachCount: number;
  outreachTarget: number;
  notes: string;
  blocks: Block[];
  goals: Goal[];
  tasks: TaskItem[];
  exercises: ExerciseRow[];
  todaysLogs: TodaysLog[];
}) {
  const [, startTransition] = useTransition();
  const isToday = dateStr === todayDate;

  const [nowMin, setNowMin] = useState<number | null>(null);
  useEffect(() => {
    if (!isToday) return;
    const update = () => {
      const d = new Date();
      setNowMin(d.getHours() * 60 + d.getMinutes());
    };
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, [isToday]);

  const [clock, setClock] = useState<string | null>(null);
  useEffect(() => {
    const update = () =>
      setClock(new Date().toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const [flash, setFlash] = useState<string | null>(null);
  function flashRow(id: string) {
    setFlash(id);
    window.setTimeout(() => setFlash((f) => (f === id ? null : f)), 420);
  }

  const [notesValue, setNotesValue] = useState(notes);
  const [newTask, setNewTask] = useState("");

  return (
    <div className="min-h-dvh grid-backplate">
      <div className="mx-auto max-w-2xl min-h-dvh border-x border-line bg-bg/95">
        <header className="flex items-center justify-between px-4 py-4 border-b border-line">
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full bg-accent glow-ring" />
            <span className="font-sans font-bold tracking-[0.22em] text-sm">PROGRAM</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-ink-dim">
              <Radio className="size-3.5" strokeWidth={2} />
              <span className="font-mono text-[11px] tabular-nums">{clock ?? "--:--:--"}</span>
            </div>
            <button
              onClick={() => startTransition(() => logoutAction())}
              aria-label="Ieșire"
              className="text-ink-dim hover:text-ink"
            >
              <LogOut className="size-4" strokeWidth={2} />
            </button>
          </div>
        </header>

        <main className="px-4 py-5 flex flex-col gap-8">
          {/* Day nav */}
          <div className="flex items-center justify-between">
            <Link
              href={`/day/${prevDate}`}
              aria-label="Ziua anterioară"
              className="size-8 flex items-center justify-center border border-line text-ink-dim hover:border-line-strong hover:text-ink"
            >
              <ChevronLeft className="size-4" />
            </Link>
            <div className="text-center">
              <div className="font-mono text-2xl font-semibold tracking-wide tabular-nums">
                {dateStr}
              </div>
              <div className="text-[11px] tracking-[0.16em] text-accent uppercase mt-0.5">
                {templateName}
                {workoutDayType !== "REST" ? ` · ${WORKOUT_LABEL[workoutDayType]}` : ""}
              </div>
              {!isToday && (
                <Link
                  href={`/day/${todayDate}`}
                  className="inline-block mt-1.5 text-[10px] tracking-[0.12em] text-ink-faint hover:text-accent uppercase border border-line px-2 py-0.5"
                >
                  Azi
                </Link>
              )}
            </div>
            <Link
              href={`/day/${nextDate}`}
              aria-label="Ziua următoare"
              className="size-8 flex items-center justify-center border border-line text-ink-dim hover:border-line-strong hover:text-ink"
            >
              <ChevronRight className="size-4" />
            </Link>
          </div>

          {/* Outreach instrument */}
          <div className="border border-line bg-bg-raised p-3 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-ink-dim">
              <Target className="size-3.5" strokeWidth={2} />
              <span className="text-[10px] font-semibold tracking-[0.14em] uppercase">Outreach</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-3xl font-bold leading-none tabular-nums text-accent glow-text">
                {outreachCount}
              </span>
              <span className="font-mono text-sm text-ink-faint">/{outreachTarget}</span>
              <div className="flex-1 h-1.5 bg-bg-inset border border-line overflow-hidden">
                <div
                  className="h-full bg-accent transition-all"
                  style={{ width: `${Math.min(100, (outreachCount / outreachTarget) * 100)}%` }}
                />
              </div>
              <button
                onClick={() => startTransition(() => adjustOutreachAction(dayInstanceId, -1, dateStr))}
                className="size-6 flex items-center justify-center border border-line text-ink-dim hover:text-ink"
                aria-label="Scade"
              >
                <Minus className="size-3.5" />
              </button>
              <button
                onClick={() => startTransition(() => adjustOutreachAction(dayInstanceId, 1, dateStr))}
                className="size-6 flex items-center justify-center border border-line text-ink-dim hover:text-ink"
                aria-label="Crește"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Goals */}
          <section>
            <SectionLabel>Obiective azi</SectionLabel>
            <div className="flex flex-col gap-1.5">
              {goals.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center gap-3 border border-line bg-bg-raised px-3 py-2"
                >
                  <button
                    onClick={() => startTransition(() => toggleGoalAction(g.id, dateStr))}
                    className={`shrink-0 size-4 border flex items-center justify-center ${
                      g.done ? "border-accent bg-accent" : "border-line-strong"
                    }`}
                    aria-label="Bifează obiectivul"
                  >
                    {g.done && (
                      <svg viewBox="0 0 10 10" className="size-2.5">
                        <path d="M1 5l2.5 2.5L9 2" stroke="var(--accent-ink)" strokeWidth="1.6" fill="none" />
                      </svg>
                    )}
                  </button>
                  <input
                    defaultValue={g.text}
                    placeholder={`Obiectiv ${g.order}`}
                    onBlur={(e) => {
                      if (e.target.value !== g.text) {
                        startTransition(() => updateGoalTextAction(g.id, e.target.value, dateStr));
                      }
                    }}
                    className={`flex-1 min-w-0 bg-transparent text-sm outline-none placeholder:text-ink-faint ${
                      g.done ? "text-ink-faint" : "text-ink"
                    }`}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Timeline */}
          <section>
            <SectionLabel>Program</SectionLabel>
            <div className="flex flex-col gap-1">
              {blocks.length === 0 && (
                <p className="text-sm text-ink-faint border border-line bg-bg-raised px-3 py-4 text-center">
                  Nicio zonă orară definită pentru ziua asta încă.
                </p>
              )}
              {blocks.map((b) => {
                const Icon = BLOCK_ICON[b.type];
                const isActive =
                  isToday &&
                  !b.completed &&
                  nowMin !== null &&
                  toMin(b.startTime) <= nowMin &&
                  nowMin < Math.max(toMin(b.endTime), toMin(b.startTime) + 1);
                return (
                  <button
                    key={b.id}
                    onClick={() => {
                      flashRow(b.id);
                      startTransition(() => toggleBlockAction(b.id, dateStr));
                    }}
                    className={`flex items-center gap-3 px-3 py-2.5 border text-left transition-colors ${
                      isActive ? "border-accent glow-ring bg-bg-raised" : "border-line bg-bg-raised hover:border-line-strong"
                    } ${flash === b.id ? "lock-in-flash" : ""}`}
                  >
                    <span className="font-mono text-[11px] text-ink-dim tabular-nums w-[92px] shrink-0">
                      {b.startTime}
                      {b.endTime !== b.startTime ? `–${b.endTime}` : ""}
                    </span>
                    <span
                      className={`size-6 shrink-0 flex items-center justify-center border ${
                        b.completed ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-ink-dim"
                      }`}
                    >
                      <Icon className="size-3.5" strokeWidth={2} />
                    </span>
                    <span className={`text-sm flex-1 min-w-0 truncate ${b.completed ? "text-ink-faint" : "text-ink"}`}>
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

          {/* Gym */}
          {workoutDayType !== "REST" && (
            <section>
              <SectionLabel>Sală azi — {WORKOUT_LABEL[workoutDayType]}</SectionLabel>
              <div className="flex flex-col gap-2">
                {exercises.map((ex) => (
                  <ExerciseCard
                    key={ex.id}
                    exercise={ex}
                    dayInstanceId={dayInstanceId}
                    workoutDayType={workoutDayType}
                    dateStr={dateStr}
                    logs={todaysLogs.filter((l) => l.exerciseTemplateId === ex.id)}
                  />
                ))}
                {exercises.length === 0 && (
                  <p className="text-sm text-ink-faint border border-line bg-bg-raised px-3 py-4 text-center">
                    Niciun exercițiu configurat pentru {WORKOUT_LABEL[workoutDayType]} încă.
                  </p>
                )}
              </div>
            </section>
          )}

          {/* Tasks */}
          <section>
            <SectionLabel>Task-uri</SectionLabel>
            <div className="flex flex-col gap-1.5">
              {tasks.map((t) => (
                <div key={t.id} className="flex items-center gap-3 border border-line bg-bg-raised px-3 py-2">
                  <button
                    onClick={() => startTransition(() => toggleTaskAction(t.id, dateStr))}
                    className={`shrink-0 size-4 border flex items-center justify-center ${
                      t.done ? "border-accent bg-accent" : "border-line-strong"
                    }`}
                    aria-label="Bifează task-ul"
                  >
                    {t.done && (
                      <svg viewBox="0 0 10 10" className="size-2.5">
                        <path d="M1 5l2.5 2.5L9 2" stroke="var(--accent-ink)" strokeWidth="1.6" fill="none" />
                      </svg>
                    )}
                  </button>
                  <span className={`flex-1 min-w-0 truncate text-sm ${t.done ? "text-ink-faint" : "text-ink"}`}>
                    {t.title}
                  </span>
                  <button
                    onClick={() => startTransition(() => deleteTaskAction(t.id, dateStr))}
                    className="text-ink-faint hover:text-danger"
                    aria-label="Șterge task-ul"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
              <form
                action={() => {
                  const value = newTask;
                  setNewTask("");
                  startTransition(() => addTaskAction(dayInstanceId, value, dateStr));
                }}
                className="flex items-center gap-2 border border-line bg-bg-inset px-3 py-2"
              >
                <input
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="task nou…"
                  className="flex-1 min-w-0 bg-transparent text-sm outline-none placeholder:text-ink-faint"
                />
                <button
                  type="submit"
                  disabled={!newTask.trim()}
                  className="text-ink-dim hover:text-accent disabled:opacity-30"
                  aria-label="Adaugă task"
                >
                  <Plus className="size-4" />
                </button>
              </form>
            </div>
          </section>

          {/* Notes */}
          <section>
            <SectionLabel>Note</SectionLabel>
            <textarea
              value={notesValue}
              onChange={(e) => setNotesValue(e.target.value)}
              onBlur={() => startTransition(() => updateNotesAction(dayInstanceId, notesValue, dateStr))}
              placeholder="notițe libere pentru ziua asta…"
              rows={3}
              className="w-full bg-bg-raised border border-line px-3 py-2 text-sm text-ink outline-none focus:border-accent placeholder:text-ink-faint resize-none"
            />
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

function ExerciseCard({
  exercise,
  dayInstanceId,
  workoutDayType,
  dateStr,
  logs,
}: {
  exercise: ExerciseRow;
  dayInstanceId: string;
  workoutDayType: WorkoutDayType;
  dateStr: string;
  logs: TodaysLog[];
}) {
  const [, startTransition] = useTransition();
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const weightRef = useRef<HTMLInputElement>(null);

  function submitSet() {
    const w = parseFloat(weight);
    const r = parseInt(reps, 10);
    if (!Number.isFinite(w) || !Number.isFinite(r) || w <= 0 || r <= 0) return;
    startTransition(() =>
      logExerciseSetAction({
        dayInstanceId,
        workoutDayType,
        exerciseTemplateId: exercise.id,
        exerciseName: exercise.name,
        weightKg: w,
        reps: r,
        dateStr,
      })
    );
    setWeight("");
    setReps("");
    weightRef.current?.focus();
  }

  return (
    <div className="border border-line bg-bg-raised px-3 py-2.5 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm truncate">{exercise.name}</div>
          <div className="text-[10px] text-ink-faint mt-0.5">
            țintă {exercise.targetSets}×{exercise.targetReps}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[9px] tracking-[0.1em] text-ink-faint uppercase">ultima dată</div>
          <div className="font-mono text-sm font-semibold tabular-nums">
            {exercise.lastKg !== null ? (
              <>
                {exercise.lastKg}
                <span className="text-ink-faint">kg × </span>
                {exercise.lastReps}
              </>
            ) : (
              <span className="text-ink-faint">—</span>
            )}
          </div>
        </div>
      </div>

      {logs.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {logs.map((l) => (
            <span
              key={l.id}
              className="group flex items-center gap-1.5 font-mono text-[11px] tabular-nums border border-accent/50 text-accent px-2 py-0.5"
            >
              {l.weightKg}kg × {l.reps}
              <button
                onClick={() => startTransition(() => deleteExerciseLogAction(l.id, dateStr))}
                className="text-accent/60 hover:text-danger"
                aria-label="Șterge setul"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-1.5">
        <input
          ref={weightRef}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submitSet()}
          type="number"
          inputMode="decimal"
          placeholder="kg"
          className="w-16 bg-bg-inset border border-line px-2 py-1 text-xs font-mono text-ink outline-none focus:border-accent placeholder:text-ink-faint"
        />
        <span className="text-ink-faint text-xs">×</span>
        <input
          value={reps}
          onChange={(e) => setReps(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submitSet()}
          type="number"
          inputMode="numeric"
          placeholder="reps"
          className="w-16 bg-bg-inset border border-line px-2 py-1 text-xs font-mono text-ink outline-none focus:border-accent placeholder:text-ink-faint"
        />
        <button
          onClick={submitSet}
          className="ml-auto text-[10px] font-semibold tracking-[0.1em] uppercase border border-line px-2.5 py-1 text-ink-dim hover:border-accent hover:text-accent"
        >
          + Set
        </button>
      </div>
    </div>
  );
}
