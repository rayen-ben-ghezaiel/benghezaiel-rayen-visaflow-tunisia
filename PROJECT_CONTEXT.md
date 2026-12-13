# PROJECT_CONTEXT.md - VisaFlow Tunisia

Only validated decisions and current facts. Last updated: 2026-12-07.

## Status
- Phase 0 (discovery): done
- Phase 1 (scope and plan): approved
- Phase 2 (domain model): approved
- Phase 3 (repo, folder structure, Git workflow): approved; local skeleton created (git init, folders, .gitignore, .env.example, README.md). Not yet committed.
- Phase 4 (Docker skeleton + backend foundation): committed on `feature/backend-foundation`, partly verified (see below)
- Phase 5 (backend auth): committed on `feature/backend-auth` (branched from foundation), HTTP flow verified with an in-memory store; not verified against real MySQL.
- CRUD endpoints and the frontend are not started.
- Branches are local only; nothing pushed (no GitHub repo yet). `main` holds only the skeleton commit.

## Phase 5 (auth) design, as implemented
- Endpoints: `POST /api/auth/register` (201/400/409), `POST /api/auth/login` (200/400/401), `GET /api/auth/me` (200/401). All documented in Swagger.
- Register always creates APPLICANT; ADMIN accounts will come from the seed script only.
- Password: 8-72 chars, at least one letter and one digit; bcrypt, 10 rounds. Email trimmed and lowercased.
- JWT (HS256 via jsonwebtoken): `sub` = user id, claim `role`, lifetime from `JWT_EXPIRES_IN` (default 1h). The role is read from the token, so a role change takes effect when the token expires.
- Login returns the same 401 message for unknown email and wrong password.
- Middleware: `createAuthenticate(secret)` and `requireRole(...roles)` in `backend/src/middleware/auth.ts`.
- Auth service depends on a `UserStore` interface (Prisma implementation `PrismaUserStore`), so it can be tested with a fake.
- Errors: `HttpError` plus zod validation errors mapped to JSON `{ message, details }` by one central handler.
- Tested here with a throwaway script (23 checks, not committed). No backend test framework chosen yet; the course only requires Angular tests.

## Phase 4 verification status
- Verified here: `tsc` compiles; the API starts; `GET /api/health` returns 200; Swagger UI at `/api-docs` returns 200; unknown route returns 404 JSON; weak JWT_SECRET makes startup fail; `docker compose config` is valid.
- NOT verified: `prisma validate`, `prisma generate`, migration SQL (Prisma engine download is blocked in the assistant's environment); Docker image build and `docker compose up --build` (no Docker daemon there). Must be run on the student's machine.
- Prisma pinned to v6 (v7 requires driver adapters). Installed: express, bcrypt, jsonwebtoken, zod, swagger-ui-express, @prisma/client@6; dev: typescript, prisma@6, @types/*.
- Swagger UI path: `/api-docs` (spec written by hand in `backend/src/docs/openapi.ts`).
- No migration exists yet; how the schema reaches MySQL (migrate vs db push) is pending a decision.

## Repo and workflow (approved)
- Local folder: `/home/claude/visaflow-tunisia` (push to GitHub later once the repo exists).
- Layout: frontend/, backend/ (prisma/, uploads/), docs/, rapport/, presentation/, plus README.md, docker-compose.yml, .env.example.
- Branches: `main` plus one `feature/...` branch per task. Commit prefixes: feat, fix, docs, test, chore. Merge by Pull Request.
- Issues per task and a GitHub Project "Suivi du projet - VisaFlow Tunisia" (Backlog, À faire, En cours, En revue, Terminé).
- Language: English for README and code; French for the PDF report and slides.

## Approved domain model
Entities (9): User, Country, VisaType, RequiredDocument, Center, Slot, Appointment, Application, ApplicationDocument.

| Entity | Key fields |
|---|---|
| User | email, passwordHash (bcrypt), fullName, role (APPLICANT / ADMIN) |
| Country | name, isoCode, description, isActive (CRUD #1) |
| VisaType | country, category (TOURISM / STUDY / WORK / BUSINESS / OTHER), name, description, processingDays, feeTnd (CRUD #2) |
| RequiredDocument | visaType, name, description, isMandatory |
| Center | country, name, city, address, phone (seeded, read-only) |
| Slot | center, startsAt, capacity, isSimulated (admin CRUD) |
| Appointment | user, slot, status (BOOKED / CANCELLED), createdAt |
| Application | user, visaType, status, notes, createdAt |
| ApplicationDocument | application, requiredDocument, filePath, originalName, mimeType, size, status (PENDING / VERIFIED / REJECTED), rejectionReason |

Relationships:
- Country 1-N VisaType 1-N RequiredDocument
- Country 1-N Center 1-N Slot 1-N Appointment N-1 User
- User 1-N Application N-1 VisaType
- Application 1-N ApplicationDocument N-1 RequiredDocument

Rules:
- Slot has a capacity; free places are computed from BOOKED appointments.
- Appointments are independent of applications.
- Application statuses: DRAFT, SUBMITTED, UNDER_REVIEW, NEEDS_ACTION, READY. They describe file preparation only, never a visa decision.
- Uploads: PDF, JPG, PNG, max 5 MB, one file per checklist item (re-upload replaces it). Files served only to their owner and admins, never as public URLs.
- Booking: one active appointment per applicant per center; no booking of past or full slots; cancelling frees the place.

## Constraints
- Individual academic Angular project. Presentation: Saturday 2026-12-12. No V2.
- Time budget: 2 hours per day.
- Must start with `docker compose up --build`.
- VisaFlow is an unofficial organizational platform. No official data is claimed.

## Approved decisions
- Nature: academic demo with realistic seeded data.
- Appointment slots: seeded demo slots labeled "simulated" plus admin CRUD.
- Roles: Applicant and Admin only (Admin also does staff tasks).
- UI language: English.
- Documents: real file upload, stored in a Docker volume.
- Stack: Angular (Signals, Reactive Forms, Router, HttpClient) + Angular Material; Node.js + Express + TypeScript; MySQL 8 + Prisma; Docker Compose + Nginx; Swagger/OpenAPI.
- Auth: access-token JWT only, stored in localStorage, added by an HTTP interceptor. Route guards by role.
- Subject approved by the instructor.

## Final scope
- Auth: register, login, roles, guards, JWT interceptor.
- CRUD 1: Countries. CRUD 2: Visa types (with requirements and required documents).
- Slots: admin CRUD. Centers: seeded, read-only.
- Booking: browse slots, book, cancel (reschedule = cancel then rebook), history.
- Applications: create, upload documents against a checklist.
- Admin: review applications, verify or reject documents, change status.
- Applicant dashboard (upcoming appointment, active applications, missing documents).
- "Unofficial platform" banner and "simulated" label on demo slots.
- Academic: custom pipe, unit tests (1 service, 1 component), Swagger, Docker, README, PDF report, slides.

## Cut from scope
Admin dashboard, centers CRUD, notifications, waiting list, calendar widget, profile page, refresh tokens, staff role.

## Day plan
- Mon 7: specs, DB schema, repo and Docker skeleton, backend auth
- Tue 8: backend CRUD + Swagger
- Wed 9: Angular setup, auth, guards, interceptor, countries and visa types UI
- Thu 10: slots, booking, applications, uploads UI
- Fri 11: tests, Docker check, seed, README, bug fixing
- Sat 12: report, slides, demo rehearsal

## Open items
- GitHub username, org invitation status and exact repo name (`nom-prenom-projet-angular`). Required before pushing and creating Issues, PRs and the Kanban board.
- Commit identity set (repo-local only): rayen ben ghezaiel <rayenbenghezaiel8@gmail.com>. Co-author line `Co-Authored-By: Claude` on commits: approved.
- Schema delivery to MySQL: approved option A (`prisma migrate dev` run on the student's machine, migration committed). Waiting for the student to run `npx prisma validate` and the migration.
- helmet and cors: decided NOT to add for now.
- GitHub username and repo name: the student does not know where to find them yet (guidance given in chat).
