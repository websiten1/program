"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSessionUserId } from "@/lib/auth";
import type { WorkoutDayType } from "@/generated/prisma/client";

async function requireUserId() {
  const userId = await getSessionUserId();
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

export async function toggleBlockAction(blockId: string, dateStr: string) {
  const userId = await requireUserId();
  const block = await prisma.blockInstance.findFirst({
    where: { id: blockId, dayInstance: { userId } },
  });
  if (!block) return;
  await prisma.blockInstance.update({
    where: { id: blockId },
    data: { completed: !block.completed, completedAt: !block.completed ? new Date() : null },
  });
  revalidatePath(`/day/${dateStr}`);
}

export async function toggleGoalAction(goalId: string, dateStr: string) {
  const userId = await requireUserId();
  const goal = await prisma.dailyGoal.findFirst({
    where: { id: goalId, dayInstance: { userId } },
  });
  if (!goal) return;
  await prisma.dailyGoal.update({ where: { id: goalId }, data: { done: !goal.done } });
  revalidatePath(`/day/${dateStr}`);
}

export async function updateGoalTextAction(goalId: string, text: string, dateStr: string) {
  const userId = await requireUserId();
  await prisma.dailyGoal.updateMany({
    where: { id: goalId, dayInstance: { userId } },
    data: { text },
  });
  revalidatePath(`/day/${dateStr}`);
}

export async function adjustOutreachAction(dayInstanceId: string, delta: number, dateStr: string) {
  const userId = await requireUserId();
  const day = await prisma.dayInstance.findFirst({ where: { id: dayInstanceId, userId } });
  if (!day) return;
  const next = Math.max(0, day.outreachCount + delta);
  await prisma.dayInstance.update({ where: { id: dayInstanceId }, data: { outreachCount: next } });
  revalidatePath(`/day/${dateStr}`);
}

export async function updateNotesAction(dayInstanceId: string, text: string, dateStr: string) {
  const userId = await requireUserId();
  await prisma.dayInstance.updateMany({
    where: { id: dayInstanceId, userId },
    data: { notes: text },
  });
  revalidatePath(`/day/${dateStr}`);
}

export async function addTaskAction(dayInstanceId: string, title: string, dateStr: string) {
  const trimmed = title.trim();
  if (!trimmed) return;
  const userId = await requireUserId();
  const day = await prisma.dayInstance.findFirst({
    where: { id: dayInstanceId, userId },
    include: { tasks: true },
  });
  if (!day) return;
  await prisma.task.create({
    data: { dayInstanceId, title: trimmed, order: day.tasks.length },
  });
  revalidatePath(`/day/${dateStr}`);
}

export async function toggleTaskAction(taskId: string, dateStr: string) {
  const userId = await requireUserId();
  const task = await prisma.task.findFirst({
    where: { id: taskId, dayInstance: { userId } },
  });
  if (!task) return;
  await prisma.task.update({ where: { id: taskId }, data: { done: !task.done } });
  revalidatePath(`/day/${dateStr}`);
}

export async function deleteTaskAction(taskId: string, dateStr: string) {
  const userId = await requireUserId();
  await prisma.task.deleteMany({ where: { id: taskId, dayInstance: { userId } } });
  revalidatePath(`/day/${dateStr}`);
}

export async function logExerciseSetAction(params: {
  dayInstanceId: string;
  workoutDayType: WorkoutDayType;
  exerciseTemplateId: string;
  exerciseName: string;
  weightKg: number;
  reps: number;
  dateStr: string;
}) {
  const userId = await requireUserId();
  const day = await prisma.dayInstance.findFirst({
    where: { id: params.dayInstanceId, userId },
    include: { workoutSession: { include: { logs: true } } },
  });
  if (!day) return;

  const session =
    day.workoutSession ??
    (await prisma.workoutSession.create({
      data: { dayInstanceId: day.id, workoutDayType: params.workoutDayType },
      include: { logs: true },
    }));

  const setsForExercise = session.logs.filter(
    (l) => l.exerciseTemplateId === params.exerciseTemplateId
  ).length;

  await prisma.exerciseLog.create({
    data: {
      workoutSessionId: session.id,
      exerciseTemplateId: params.exerciseTemplateId,
      exerciseName: params.exerciseName,
      setNumber: setsForExercise + 1,
      weightKg: params.weightKg,
      reps: params.reps,
      order: session.logs.length,
    },
  });
  revalidatePath(`/day/${params.dateStr}`);
}

export async function deleteExerciseLogAction(logId: string, dateStr: string) {
  const userId = await requireUserId();
  await prisma.exerciseLog.deleteMany({
    where: { id: logId, workoutSession: { dayInstance: { userId } } },
  });
  revalidatePath(`/day/${dateStr}`);
}
