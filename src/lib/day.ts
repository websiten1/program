import { prisma } from "@/lib/prisma";
import { dateStringToUTCDate, weekdayOf } from "@/lib/date";
import { Prisma, type WorkoutDayType } from "@/generated/prisma/client";

async function resolveTemplateId(userId: string, dateStr: string) {
  const dow = weekdayOf(dateStr);

  const byWeekday = await prisma.dayTemplate.findFirst({
    where: { userId, isSystemDefault: true, weekdays: { has: dow } },
    orderBy: { createdAt: "asc" },
  });
  if (byWeekday) return byWeekday.id;

  // Fallback: no template claims this weekday (user edited templates away) —
  // use whatever template exists so the day still renders instead of crashing.
  const anyTemplate = await prisma.dayTemplate.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
  });
  return anyTemplate?.id ?? null;
}

async function createDayInstance(userId: string, dateStr: string) {
  const [templateId, settings] = await Promise.all([
    resolveTemplateId(userId, dateStr),
    prisma.settings.findUnique({ where: { userId } }),
  ]);

  const outreachTarget = settings?.outreachDailyTarget ?? 5;
  const date = dateStringToUTCDate(dateStr);

  if (!templateId) {
    // No templates exist at all for this user yet — still create the day,
    // just with an empty block list (no crash, editable later).
    return prisma.dayInstance.create({
      data: {
        userId,
        date,
        dayTemplateId: await ensureFallbackTemplate(userId),
        outreachTarget,
        goals: { create: [1, 2, 3].map((order) => ({ text: "", order })) },
      },
      include: dayInstanceInclude,
    });
  }

  const template = await prisma.dayTemplate.findUniqueOrThrow({
    where: { id: templateId },
    include: { blocks: { orderBy: { order: "asc" } } },
  });

  return prisma.dayInstance.create({
    data: {
      userId,
      date,
      dayTemplateId: templateId,
      outreachTarget,
      goals: { create: [1, 2, 3].map((order) => ({ text: "", order })) },
      blocks: {
        create: template.blocks.map((b) => ({
          label: b.label,
          startTime: b.startTime,
          endTime: b.endTime,
          type: b.type,
          icon: b.icon,
          order: b.order,
        })),
      },
    },
    include: dayInstanceInclude,
  });
}

/** A user with zero templates (edge case) still needs one row to point DayInstance.dayTemplateId at. */
async function ensureFallbackTemplate(userId: string) {
  const template = await prisma.dayTemplate.create({
    data: {
      userId,
      name: "Zi liberă",
      kind: "CUSTOM",
      workoutDayType: "REST",
    },
  });
  return template.id;
}

const dayInstanceInclude = {
  blocks: { orderBy: { order: "asc" as const } },
  goals: { orderBy: { order: "asc" as const } },
  tasks: { orderBy: { order: "asc" as const } },
  workoutSession: { include: { logs: { orderBy: { order: "asc" as const } } } },
  dayTemplate: true,
};

export type DayData = NonNullable<Awaited<ReturnType<typeof getOrCreateDayInstance>>>;

export async function getOrCreateDayInstance(userId: string, dateStr: string) {
  const date = dateStringToUTCDate(dateStr);
  const existing = await prisma.dayInstance.findUnique({
    where: { userId_date: { userId, date } },
    include: dayInstanceInclude,
  });
  if (existing) return existing;

  try {
    return await createDayInstance(userId, dateStr);
  } catch (err) {
    // Two concurrent requests (e.g. React double-render, prefetch + navigation)
    // can both miss the findUnique above and race to create the same day.
    // The loser just re-reads what the winner created instead of crashing.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return prisma.dayInstance.findUniqueOrThrow({
        where: { userId_date: { userId, date } },
        include: dayInstanceInclude,
      });
    }
    throw err;
  }
}

export async function getExerciseBoard(userId: string, workoutDayType: WorkoutDayType, dateStr: string) {
  if (workoutDayType === "REST") return [];

  const templates = await prisma.exerciseTemplate.findMany({
    where: { userId, workoutDayType },
    orderBy: { order: "asc" },
  });

  const date = dateStringToUTCDate(dateStr);

  const board = await Promise.all(
    templates.map(async (ex) => {
      const last = await prisma.exerciseLog.findFirst({
        where: {
          exerciseTemplateId: ex.id,
          workoutSession: { dayInstance: { userId, date: { lt: date } } },
        },
        orderBy: [{ workoutSession: { dayInstance: { date: "desc" } } }, { setNumber: "asc" }],
      });
      return { template: ex, last };
    })
  );

  return board;
}
