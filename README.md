# Tutorbase

Tutorbase is a web platform for independent tutors and small schools. Tutors publish courses, upload materials, and set weekly availability for live one-to-one sessions. Students browse the catalogue, enroll for free, read materials, book sessions, and ask an AI assistant that answers only from enrolled course materials (with citations).

This repository follows **Tutorbase Compact**: same stack and product idea, reduced scope so two people **pair programming ~12 hours/week total** can finish within **6 months** without stretching. Full rules: [`docs/PROJECT-SPEC.md`](docs/PROJECT-SPEC.md). Deferred work: [`docs/tasks/stretch.md`](docs/tasks/stretch.md).

## Run

Use the Node version in `.nvmrc`, then from the repository root:

```bash
pnpm install
pnpm services:up
pnpm dev
```

`pnpm services:up` starts Postgres, Redis, and MinIO with Docker Compose and waits until they are healthy. `pnpm services:down` stops them and keeps data. `pnpm services:reset` deletes the volumes and starts a clean stack.

`pnpm dev` starts the Next.js app at http://localhost:4100 and the API at http://localhost:4200/api/v1.

### Local ports

| Service       | Port | Address                      |
| ------------- | ---- | ---------------------------- |
| Next.js       | 4100 | http://localhost:4100        |
| API           | 4200 | http://localhost:4200/api/v1 |
| Postgres      | 5432 | `localhost:5432`             |
| Redis         | 6379 | `localhost:6379`             |
| MinIO S3 API  | 9000 | http://localhost:9000        |
| MinIO console | 9001 | http://localhost:9001        |

Local Postgres and MinIO credentials are `tutorbase` / `tutorbase`. The database name is `tutorbase`. The MinIO bucket `tutorbase` is created on start. These values are for local development only.

## Users

| Role    | What they can do                                                           | How they get the role                |
| ------- | -------------------------------------------------------------------------- | ------------------------------------ |
| Student | Browse, enroll, read materials, book sessions, use Ask this course         | Chooses "I want to learn" at sign-up |
| Tutor   | Everything a student can, plus manage courses, materials, and availability | Chooses "I want to teach" at sign-up |
| Admin   | Stored for moderation and support; no admin UI in Compact                  | Created by the seed script only      |

## Core flows

1. **Tutor onboarding.** Sign up, set availability/profile, create a course, upload materials, publish.
2. **Student learning.** Sign up, browse, enroll, read materials, mark done, see progress on the learning page.
3. **Booking.** Enrolled student picks a free slot in their time zone; either side can cancel (student up to 12 hours before). No email notifications in Compact.
4. **AI.** Enrolled student asks a question on the course learning page and gets a streamed answer with citations.

## Scope (Compact)

**In**

- Email/password auth with secure session cookies.
- Catalogue + course detail; course editor (details, materials, students); availability.
- Free enrollment, material upload/download, material progress.
- Session booking and cancellation (no emails).
- Deployed demo + README.
- Ask this course (streaming + citations).

**Out (stretch)**

Quizzes, quiz AI, study-plan agent, dedicated dashboards, settings/GDPR UI, booking emails, perf/e2e/Sentry passes, OAuth, Stripe, and items in [`docs/tasks/stretch.md`](docs/tasks/stretch.md).

## Stack

TypeScript end to end.

| Layer        | Choice                                                                                     |
| ------------ | ------------------------------------------------------------------------------------------ |
| Monorepo     | pnpm workspaces + Turborepo                                                                |
| Web          | Next.js (App Router), React 19, Tailwind, shadcn/ui, TanStack Query, React Hook Form + Zod |
| API          | NestJS, REST JSON under `/api/v1`, OpenAPI at `/api/docs`                                  |
| Database     | PostgreSQL + Drizzle ORM; pgvector in the same database                                    |
| Cache / jobs | Redis available locally; BullMQ email workers are stretch                                  |
| Files        | S3-compatible storage (MinIO locally, Cloudflare R2 in production), presigned uploads      |
| AI           | Vercel AI SDK; Ollama locally, a hosted provider for the live demo                         |
| Testing      | Vitest or Jest + API tests; heavy Testcontainers/Playwright suites are stretch             |
| Hosting      | Vercel (web), Neon (Postgres), object storage, a container host or small VPS for the API   |

The browser talks only to the Next.js app. `/api/*` is rewritten to the API so session cookies stay on one origin (`SameSite=Lax`).

## Repository layout

```text
apps/
  web/                    Next.js app
    src/app/[locale]/     routes, prefixed with the locale
    src/lib/api/          API client (mock, then real) behind one interface
    messages/             i18n strings
  api/                    NestJS app
    src/modules/          auth, users, courses, enrollments, materials, availability,
                          bookings, progress, ai, health
    src/db/               Drizzle schema, migrations, seed
packages/
  shared/                 Zod schemas and types used by both apps
docs/                     Compact spec, tasks, how to follow
```

## Screens (Compact)

All routes are locale-prefixed.

| Screen                         | Route                          | Who              |
| ------------------------------ | ------------------------------ | ---------------- |
| Landing                        | `/`                            | Public           |
| Sign up and log in             | `/signup`, `/login`            | Public           |
| Course catalogue               | `/courses`                     | Public           |
| Course detail                  | `/courses/[slug]`              | Public           |
| Tutor course list              | `/tutor`                       | Tutor            |
| Course editor                  | `/tutor/courses/[id]`          | Tutor (owner)    |
| Availability and tutor profile | `/tutor/availability`          | Tutor            |
| Course learning (+ Ask panel)  | `/student/courses/[slug]`      | Enrolled student |
| Book a session                 | `/student/courses/[slug]/book` | Enrolled student |

## Build phases

| Phase         | Outcome                                          |
| ------------- | ------------------------------------------------ |
| 0. Kickoff    | Repo, CI, agreed Compact spec                    |
| 1. Frontend   | Compact UI with mock data                        |
| 2. Backend    | Real API: auth, courses, materials, booking      |
| 3. Production | Live demo URL + README                           |
| 4. AI         | Ask this course only (kill switch: drop if late) |

Work is split into **~2 h pair tickets** in [`docs/tasks/`](docs/tasks/README.md). Order: [`docs/HOW-TO-FOLLOW.md`](docs/HOW-TO-FOLLOW.md).

## Quality bar

- Core Compact screens: loading/empty/error, 375 px, keyboard, i18n.
- Compact endpoints: Zod validation, role/ownership checks, standard error shape; solid tests on auth, courses, materials, bookings.
- Times in UTC; display in the viewer time zone.

## Docs

| Document                                                                                                                | What it is                                     |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| [`docs/PROJECT-SPEC.md`](docs/PROJECT-SPEC.md)                                                                          | Compact scope, rules, data model, API, screens |
| [`docs/tasks/`](docs/tasks/README.md)                                                                                   | Tickets (~2 h, Pair)                           |
| [`docs/HOW-TO-FOLLOW.md`](docs/HOW-TO-FOLLOW.md)                                                                        | Pair schedule and weekly loop                  |
| [`docs/ROADMAP.md`](docs/ROADMAP.md)                                                                                    | Learning track and job search                  |
| [Wireframes](https://cursor.com/canvas/store-313d95f8-a359-408f-b7f5-88523446e4f6/52a8c66e-bc0f-4c11-93e5-5fca28bde28b) | Compact layouts (+ Stretch group for deferred) |
| [`scripts/create-issues.mjs`](scripts/create-issues.mjs)                                                                | Creates GitHub issues from phase tickets       |

The Compact spec wins when a ticket and the spec disagree: fix one of them in a pull request so they match again.
