# VisaFlow Tunisia

A web platform that helps Tunisian citizens organize and prepare their visa procedures: explore destination countries and visa types, book appointments, build application files and upload the required documents.

> **VisaFlow is an unofficial organizational platform.** It is not an embassy or an official visa center. Appointment slots are managed internally or are clearly labeled as simulated data. Visa information shown here must not be treated as official requirements.

**Status:** project skeleton only. No application code yet.

## Planned stack

- Frontend: Angular, Signals, Reactive Forms, Angular Material, served by Nginx
- Backend: Node.js, Express, TypeScript, Prisma, JWT, Swagger/OpenAPI
- Database: MySQL 8
- Infrastructure: Docker Compose

## Repository layout

```
frontend/       Angular app (+ Dockerfile)
backend/        Express API (+ Dockerfile), Prisma schema and seed
docs/           Technical documentation, Swagger screenshot
rapport/        PDF report
presentation/   Slides
```

## Prerequisites, run command and URLs

To be completed once Docker is configured (target: `docker compose up --build`).
