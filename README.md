# VisaFlow Tunisia

A web platform that helps Tunisian citizens organize and prepare their visa procedures: explore destination countries, compare visa types and see the document checklist of each one.

> **VisaFlow is an unofficial organizational platform.** It is not an embassy or an official visa center. All visa information shown is **demo data**, not official requirements. A banner on every page says so.

Academic project for the Angular module (individual work).

## Features

**Applicants (public + registered users)**
- Browse destination countries, with search
- Open a country (route `/countries/:id`) and see its visa types, filterable by category
- Each visa type shows its processing time, a demo fee and its **document checklist** (required / optional)
- Register and log in

**Administrators**
- Full CRUD on **Countries** and on **Visa types** (the two graded entities)
- A visa type is edited together with its dynamic document checklist
- Guarded area under `/admin` (role `ADMIN` required, enforced by the API too)

**Scope note:** appointment booking, application files and document upload were planned (the database schema still contains their tables) but were cut for time. They are not available in this version.

## Run it

**Prerequisites:** Docker Desktop (with Docker Compose v2) running. Nothing else is needed.

```bash
cp .env.example .env        # Windows PowerShell: copy .env.example .env
# edit .env: choose ADMIN_PASSWORD (and change the other secrets if you wish)
docker compose up --build
```

| What | URL |
|---|---|
| Application | http://localhost:4200 |
| Swagger UI (API documentation) | http://localhost:5000/api-docs |
| API health check | http://localhost:5000/api/health |

The first build takes a few minutes. At start-up the API creates the tables, then seeds demo data (idempotent): an administrator account, 5 countries and 9 visa types with checklists.

**Admin login:** the email and password you set in `.env` (`ADMIN_EMAIL`, default `admin@visaflow.tn`, and `ADMIN_PASSWORD`). Anyone who registers through the site gets the `APPLICANT` role: admin accounts cannot be created from the API.

To stop: `Ctrl+C`, then `docker compose down` (add `-v` to also delete the database).

## Swagger UI

![Swagger UI](docs/swagger-ui.png)

> Add your screenshot of http://localhost:5000/api-docs as `docs/swagger-ui.png`.

Every endpoint documents its description, parameters, request body and response codes.

| Endpoint | Access |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login` | public |
| `GET /api/auth/me` | logged in |
| `GET /api/countries`, `GET /api/countries/{id}` | public |
| `POST`, `PUT /api/countries/{id}`, `DELETE /api/countries/{id}` | admin |
| `GET /api/visa-types?countryId=&category=`, `GET /api/visa-types/{id}` | public |
| `POST`, `PUT /api/visa-types/{id}`, `DELETE /api/visa-types/{id}` | admin |

## Architecture

```
Browser ──> Nginx (frontend container, :4200) ──/api──> Express API (:5000) ──> MySQL 8
               serves the Angular build           JWT, zod validation, Prisma
```

- The browser only talks to Nginx. Nginx serves the Angular files and forwards `/api` to the API (no CORS needed).
- `docker-compose.yml` starts three services: `db` (MySQL 8.4), `api`, `frontend`. Uploaded-files and database data live in Docker volumes.

### Repository layout

```
frontend/       Angular 22 app (+ Dockerfile: Node build stage, then Nginx)
backend/        Express + TypeScript API, Prisma schema, seed (+ Dockerfile)
docs/           technical documentation, Swagger screenshot
rapport/        PDF report
presentation/   slides
```

### Angular concepts demonstrated

| Requirement | Where |
|---|---|
| Components, reusable | `shared/components`: `country-card`, `visa-type-card`, `empty-state`, `confirm-dialog`, `disclaimer-banner` |
| `@Input` / `@Output` | `CountryCardComponent` (`@Input country`, `@Output selected`), used by `countries-list` |
| `@if`, `@for`, `@switch` | all templates |
| Custom pipes | `ProcessingTimePipe` (15 -> "about 2 weeks"), `CategoryLabelPipe` |
| Services + dependency injection | `core/*.service.ts`, `inject()` everywhere |
| Routing with parameters | `/countries/:id`, `/admin/countries/:id/edit`, `/admin/visa-types/:id/edit`, lazy-loaded |
| Reactive forms | login, register, country form, visa type form (with a `FormArray` checklist) |
| Custom validators | `shared/validators.ts`: `isoCodeValidator`, `passwordStrengthValidator`, `matchFieldsValidator` (group), `integerValidator`, `uniqueDocumentNamesValidator` (FormArray) |
| HttpClient + CRUD | `CountryService`, `VisaTypeService` |
| State with Signals + services | `signal`, `computed`, `asReadonly` in `AuthService`, `CountryService`, `VisaTypeService` and the pages |
| Guards (bonus) | `authGuard`, `adminGuard`, `guestGuard` in `core/guards.ts` |
| Interceptors (bonus) | `authInterceptor` (adds the JWT), `errorInterceptor` (network, 401 / 403 / 5xx handled centrally) in `core/interceptors.ts` |
| Unit tests | see below |

### Technical choices (and why)

- **Angular Material**: accessible form fields, table, dialog and snackbar without writing them from scratch. No icon font is used, so nothing depends on an external CDN.
- **JWT stored in `localStorage`** and sent by an interceptor: simplest approach that fits the interceptor requirement. The trade-off is that a script injected into the page could read it (XSS); an `httpOnly` cookie would avoid that but needs CSRF handling. The API checks the token on every protected route, the client-side guards are only for convenience.
- **Prisma + MySQL**: the schema is a single readable file and queries are typed.
- **Validation twice**: Angular forms for fast feedback, `zod` on the API because the client can never be trusted.
- **Stores behind interfaces** in the API (`CountryStore`, `UserStore`...): services depend on an interface, so business logic can be tested without a database.
- **`prisma db push` at container start** instead of migration files, to keep the one-command start simple.

## Tests

Frontend unit tests (Vitest, jsdom):

```bash
cd frontend
npm ci
npm test            # or: npx ng test --watch=false
```

They cover `CountryService` (HttpTestingController), `AuthService` (session, token, interceptor), the route guards, `CountryCardComponent` (`@Input` and `@Output`), both pipes and the custom validators.

## Local development without Docker

```bash
# API (needs a MySQL database and a .env with DATABASE_URL, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD)
cd backend && npm ci && npm run build && npm run start:docker

# Angular (proxies /api to http://localhost:5000)
cd frontend && npm ci && npm start       # http://localhost:4200
```

## Git workflow

One branch per feature (`feature/backend-auth`, `feature/countries-visa-types`, `feature/frontend-*`...), small commits with prefixes (`feat`, `fix`, `docs`, `test`, `chore`), merged into `main` by Pull Request. Tasks are tracked as Issues on the GitHub Project "Suivi du projet - VisaFlow Tunisia".

## Sources and AI assistance

- Angular, Angular Material, RxJS, Prisma, Express, zod and Swagger UI documentation.
- The project was developed with the help of an AI assistant (Claude, Anthropic) for planning, code and review. The author reviewed, ran and is able to explain the code.
