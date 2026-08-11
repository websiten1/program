import { redirect } from "next/navigation";
import { getSessionUserId } from "@/lib/auth";
import { getExerciseBoard, getOrCreateDayInstance } from "@/lib/day";
import { addDaysToDateString, isValidDateString, todayDateString } from "@/lib/date";
import DayView from "./day-view";

export default async function DayPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;

  if (!isValidDateString(date)) {
    redirect(`/day/${todayDateString()}`);
  }

  const userId = await getSessionUserId();
  if (!userId) redirect("/login");

  const day = await getOrCreateDayInstance(userId, date);
  const board = await getExerciseBoard(userId, day.dayTemplate.workoutDayType, date);

  return (
    <DayView
      dateStr={date}
      prevDate={addDaysToDateString(date, -1)}
      nextDate={addDaysToDateString(date, 1)}
      todayDate={todayDateString()}
      templateName={day.dayTemplate.name}
      workoutDayType={day.dayTemplate.workoutDayType}
      dayInstanceId={day.id}
      outreachCount={day.outreachCount}
      outreachTarget={day.outreachTarget}
      notes={day.notes ?? ""}
      blocks={day.blocks.map((b) => ({
        id: b.id,
        label: b.label,
        startTime: b.startTime,
        endTime: b.endTime,
        type: b.type,
        completed: b.completed,
      }))}
      goals={day.goals.map((g) => ({ id: g.id, text: g.text, done: g.done, order: g.order }))}
      tasks={day.tasks.map((t) => ({ id: t.id, title: t.title, done: t.done }))}
      exercises={board.map((row) => ({
        id: row.template.id,
        name: row.template.name,
        targetSets: row.template.targetSets,
        targetReps: row.template.targetReps,
        lastKg: row.last?.weightKg ?? null,
        lastReps: row.last?.reps ?? null,
      }))}
      todaysLogs={(day.workoutSession?.logs ?? []).map((l) => ({
        id: l.id,
        exerciseTemplateId: l.exerciseTemplateId,
        exerciseName: l.exerciseName,
        weightKg: l.weightKg,
        reps: l.reps,
        setNumber: l.setNumber,
      }))}
    />
  );
}
