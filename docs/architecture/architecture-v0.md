# MAIOS Architecture V0

## Shape

```txt
Browser
  ↓
Next.js Dashboard
  ↓
Fastify API
  ↓
Prisma
  ↓
PostgreSQL

Fastify API
  ↓
BullMQ / Redis
  ↓
Worker jobs
```

## Monorepo

```txt
apps/api        HTTP API
apps/dashboard  Web UI
apps/worker     Background jobs
packages/database Prisma schema/client
packages/shared Shared enums/schemas
packages/ai     AI model gateway
packages/security Audit/security helpers
```

## Core objects

- User
- Project
- EventEdition
- Company
- Contact
- Document
- Task
- Decision
- AuditLog
- MarketBrief
- ConceptNote

## Lifecycle vs status

Lifecycle explains commercial/project progression.

Status explains operational state.

Example:

```txt
lifecycle_stage = PROPOSAL_SENT
status = WAITING
next_action = Relancer après validation direction
```
