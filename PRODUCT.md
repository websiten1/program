# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router) + TypeScript, Tailwind CSS, Prisma + Neon PostgreSQL, NextAuth (single-user credentials/JWT, no DB session adapter), deployed on Vercel. PWA: manifest + service worker, installable on iPhone/Android. User-specified in full, not delegated.

## Users

A single person (the owner, sole user — no multi-tenant or shared accounts). A disciplined, early-rising student: gym at 4am, medical/health-sciences coursework (SMU), a side AI-automation business requiring daily outreach, ongoing theological study/ministry work, and a long-distance relationship (calls during commute, partner in a different timezone). The product exists to run their own day, not to serve an audience.

## Product Purpose

A personal daily command console that holds the owner's real schedule (day blocks by time), tracks completion of each block, counts business outreach against a daily target, records three daily goals, logs gym sets/weights with automatic recall of the previous session per exercise, holds free-form notes and ad-hoc tasks per day, and shows progress statistics (strength progression, streaks, outreach totals). Success = the owner never loses this data (real persistent DB, multi-device) and can glance at it once and know exactly where they stand for the day.

## Positioning

Not a generic to-do list, habit tracker, or calendar app (Notion/Todoist-shaped). It is closer to a personal instrument panel: a fixed daily structure the owner built themselves, rendered with the legibility and restraint of a control/monitoring display rather than a friendly productivity app. The mechanism a soft consumer app can't copy: the whole surface is tuned for a single glance under time pressure (4am, mid-commute, mid-workout), not for browsing or delight.

## Operating Context

Used on a phone as an installed PWA, standalone display (no browser chrome). First touch of the day is ~4am before/during the gym commute; used again during commute to class, during work blocks, at the gym logging sets between exercises, and at night before sleep. Both weekday (school/gym/business/theology blocks) and weekend (relaxed, Sunday liturgy) structures apply, plus occasional special days (exam day, travel day) the owner assigns manually. Editing the schedule and exercise lists happens in-app, without touching code, because the schedule changes as terms/commitments change (e.g. when SMU classes start).

## Capabilities and Constraints

- Single-user auth (password-based), no signup flow, no multi-account concerns.
- Day templates (weekday / weekend / custom) made of ordered time blocks; owner can add, remove, rename, move, and retime blocks per template, and apply a template/override to any specific calendar date.
- Calendar navigation (prev/next day, jump to "today"); each date resolves to its template's blocks, which can then be edited per-instance without changing the template.
- Per-block completion toggle with a decisive, non-playful "locked in" interaction (not a bouncy checkbox).
- Outreach counter (+/-) against a daily target, displayed as a gauge/instrument, target editable in settings.
- "3 goals for today" — exactly three free-text fields per day, each independently completable.
- Gym tracking: exercises are grouped by workout-day type (Push / Back+Biceps / Legs), editable by the owner (add/remove exercises, change target sets/reps). Logging a session records weight (kg) + reps per set; the UI must surface "last time: Xkg × Y" pulled from the most recent prior session of that same exercise. Optional note per session.
- Ad-hoc tasks/appointments and a free-text note field on any calendar day, independent of the template.
- Statistics view: weight-over-time per exercise (progression, esp. back width goal), day-streak (consecutive days with the plan followed), outreach totals per week/month.
- Settings: accent color (owner picks from a short list of tactical options), wake/sleep time, daily outreach target.
- Data durability is the top priority: everything above must persist in Postgres, not local-only storage, so it survives device changes.
- Undecided/open: exact accent color — to be settled visually from the mockup (owner is comparing amber vs. tactical green vs. phosphor green before committing).

## Brand Commitments

None — no product name, logo, or external identity was specified; this is a private tool with no audience beyond the owner. No existing visual system to preserve (greenfield).

## Evidence on Hand

Real, owner-authored content to seed as defaults (not placeholder data):
- Full weekday time-block schedule, 4:00–21:00 (gym → SMU → faith block → money/outreach block → coursework → deep work → partner time → theology block → commute → dinner → wind-down → sleep).
- Weekend/Sunday structure (recovery, family/partner time, liturgy).
- Gym split: Mon/Thu = Push, Tue/Fri = Back+Biceps (primary goal: back width), Wed = Legs+abs, with a starting exercise list, target sets/reps, and the owner's stats (beginner, <1yr training, 194cm/98kg, full gym access).
No other existing app, dataset, or migration source.

## Product Principles

1. Persistence over convenience — every piece of state (checks, weights, notes, counters) writes to the real database immediately; nothing lives only in local/session state.
2. Editable, not hardcoded — the shipped schedule and exercise lists are defaults the owner can restructure in-app as their commitments change, never a fixed template requiring a code change.
3. One glance, full status — every screen is legible in under a second (large instrument-style numbers for time/weight/streak/count) because it's read at 4am, mid-commute, or between sets, not browsed at leisure.
4. Restraint over decoration — a single accent color, sharp/decisive feedback, no playful or soft affordances; every visual choice should read as "control panel," never "cute agenda."
5. Continuity over completeness — recalling the previous session's numbers (gym) and the running streak matters more than exhaustive feature breadth; the product optimizes for the owner returning every single day.

## Accessibility & Inclusion

Single named user, own device; no assistive-technology requirement was stated. Read primarily in low ambient light (pre-dawn, commute) and often quickly/one-handed, so body text must clear standard contrast minimums regardless of the dark theme (own display, not just aesthetic).
