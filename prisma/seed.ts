import { config } from "dotenv";
config({ path: ".env" });
config({ path: ".env.local", override: true });

import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient, BlockType, WorkoutDayType } from "../src/generated/prisma/client.js";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

type BlockSeed = {
  label: string;
  start: string;
  end: string;
  type: BlockType;
};

function weekdayBlocks(gymLabel: string): BlockSeed[] {
  return [
    { label: "Drum spre sală", start: "04:00", end: "04:15", type: BlockType.COMMUTE },
    { label: gymLabel, start: "04:15", end: "05:45", type: BlockType.GYM },
    { label: "Duș, îmbrăcat, mâncare", start: "05:45", end: "06:15", type: BlockType.HYGIENE },
    { label: "Drum spre SMU", start: "06:15", end: "07:00", type: BlockType.COMMUTE },
    { label: "Biblie", start: "07:00", end: "07:20", type: BlockType.FAITH },
    { label: "Bloc bani — AI automation", start: "07:20", end: "09:00", type: BlockType.MONEY },
    { label: "Facultate", start: "09:00", end: "13:00", type: BlockType.SCHOOL },
    { label: "Deep work — Dicționar grec", start: "13:00", end: "15:00", type: BlockType.DEEP_WORK },
    { label: "Prietena", start: "15:00", end: "16:00", type: BlockType.PARTNER },
    { label: "Bloc teologic", start: "16:00", end: "18:00", type: BlockType.MINISTRY },
    { label: "Navetă spre casă", start: "18:00", end: "18:45", type: BlockType.COMMUTE },
    { label: "Masa serioasă a zilei", start: "18:45", end: "19:45", type: BlockType.MEAL },
    { label: "Timp liber, familie", start: "19:45", end: "20:45", type: BlockType.FREE_TIME },
    { label: "Citit ușor, fără ecrane", start: "20:45", end: "21:00", type: BlockType.READING },
    { label: "Culcare", start: "21:00", end: "21:00", type: BlockType.SLEEP },
  ];
}

const WEEKEND_BLOCKS: BlockSeed[] = [
  { label: "Recuperare — plimbare, fără greutăți", start: "08:00", end: "09:30", type: BlockType.GYM },
  { label: "Sfânta Liturghie (Duminică)", start: "09:30", end: "12:00", type: BlockType.MINISTRY },
  { label: "Prânz + familie", start: "12:00", end: "14:00", type: BlockType.MEAL },
  { label: "Timp cu prietena / familia", start: "14:00", end: "18:00", type: BlockType.PARTNER },
  { label: "Masa serioasă a zilei", start: "18:00", end: "19:00", type: BlockType.MEAL },
  { label: "Timp liber", start: "19:00", end: "21:30", type: BlockType.FREE_TIME },
  { label: "Culcare", start: "21:30", end: "21:30", type: BlockType.SLEEP },
];

const PUSH_EXERCISES = [
  { name: "Împins gantere banc", sets: 3, reps: "8-10", muscle: "Piept" },
  { name: "Împins deasupra capului", sets: 3, reps: "8-10", muscle: "Umeri" },
  { name: "Ridicări laterale", sets: 3, reps: "12-15", muscle: "Umeri" },
  { name: "Fluturări / peck deck", sets: 2, reps: "12", muscle: "Piept" },
  { name: "Extensii triceps", sets: 2, reps: "12", muscle: "Triceps" },
];

const BACK_BICEPS_EXERCISES = [
  { name: "Lat pulldown priză largă", sets: 4, reps: "8-10", muscle: "Spate — lățime" },
  { name: "Ramat cablu șezând", sets: 3, reps: "10", muscle: "Spate" },
  { name: "Ramat gantera un braț", sets: 3, reps: "10", muscle: "Spate" },
  { name: "Pullover cablu", sets: 2, reps: "12", muscle: "Spate / Piept" },
  { name: "Flexii biceps", sets: 2, reps: "12", muscle: "Biceps" },
];

const LEGS_EXERCISES = [
  { name: "Presă", sets: 3, reps: "10-12", muscle: "Cvadriceps" },
  { name: "Genuflexiuni goblet", sets: 3, reps: "10", muscle: "Picioare" },
  { name: "Îndreptări romanești", sets: 3, reps: "10", muscle: "Ischio" },
  { name: "Ridicări pe vârfuri", sets: 3, reps: "15", muscle: "Gambe" },
  { name: "Plank", sets: 3, reps: "40s", muscle: "Abdomen" },
];

async function main() {
  const email = process.env.SEED_USER_EMAIL ?? "radu.r.andrei@outlook.com";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`User ${email} already exists (id ${existing.id}) — skipping seed.`);
    return;
  }

  const password = process.env.SEED_USER_PASSWORD ?? randomBytes(9).toString("base64url");
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      settings: { create: {} },
    },
  });

  const templates: {
    name: string;
    kind: "WEEKDAY" | "WEEKEND";
    workoutDayType: WorkoutDayType;
    weekdays: number[];
    blocks: BlockSeed[];
  }[] = [
    {
      name: "Zi de școală — Împinge",
      kind: "WEEKDAY",
      workoutDayType: WorkoutDayType.PUSH,
      weekdays: [1, 4], // Luni, Joi
      blocks: weekdayBlocks("Sală — Împinge (piept, umeri, triceps)"),
    },
    {
      name: "Zi de școală — Spate + Biceps",
      kind: "WEEKDAY",
      workoutDayType: WorkoutDayType.BACK_BICEPS,
      weekdays: [2, 5], // Marți, Vineri
      blocks: weekdayBlocks("Sală — Spate + Biceps"),
    },
    {
      name: "Zi de școală — Picioare",
      kind: "WEEKDAY",
      workoutDayType: WorkoutDayType.LEGS,
      weekdays: [3], // Miercuri
      blocks: weekdayBlocks("Sală — Picioare + abdomen"),
    },
    {
      name: "Weekend",
      kind: "WEEKEND",
      workoutDayType: WorkoutDayType.REST,
      weekdays: [0, 6], // Duminică, Sâmbătă
      blocks: WEEKEND_BLOCKS,
    },
  ];

  for (const t of templates) {
    await prisma.dayTemplate.create({
      data: {
        userId: user.id,
        name: t.name,
        kind: t.kind,
        workoutDayType: t.workoutDayType,
        isSystemDefault: true,
        weekdays: t.weekdays,
        blocks: {
          create: t.blocks.map((b, i) => ({
            label: b.label,
            startTime: b.start,
            endTime: b.end,
            type: b.type,
            order: i,
          })),
        },
      },
    });
  }

  const exerciseSets: [WorkoutDayType, typeof PUSH_EXERCISES][] = [
    [WorkoutDayType.PUSH, PUSH_EXERCISES],
    [WorkoutDayType.BACK_BICEPS, BACK_BICEPS_EXERCISES],
    [WorkoutDayType.LEGS, LEGS_EXERCISES],
  ];

  for (const [workoutDayType, exercises] of exerciseSets) {
    await prisma.exerciseTemplate.createMany({
      data: exercises.map((e, i) => ({
        userId: user.id,
        workoutDayType,
        name: e.name,
        targetSets: e.sets,
        targetReps: e.reps,
        muscleGroup: e.muscle,
        order: i,
      })),
    });
  }

  console.log("Seeded user:", email);
  console.log("Password:", password);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
