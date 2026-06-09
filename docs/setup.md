# MAIOS V0 Local Setup

## Sequence

```bash
pnpm install
cp .env.example .env
docker compose down -v
docker compose up -d
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
pnpm check:local
pnpm smoke:ui
pnpm smoke:intake
pnpm smoke:pulse-nova
pnpm smoke:exports
pnpm smoke:audit
pnpm smoke:documents
```

Create `.env` locally from `.env.example` before running the app. Never commit `.env`.

## Notes

- `docker compose down -v` is only for resetting a local environment without useful data.
- Do not use `docker compose down -v` on any database containing useful data.
- MAIOS V0 intentionally uses Prisma 6.x to keep the local bootstrap stable.
- Prisma 7 will be revisited later, after the starter is fully stable.

## Validation attendue du seed

```txt
User >= 1
Project >= 1
Company >= 1
Contact >= 1
Document >= 1
Task >= 1
Decision >= 1
```

Prisma 6 est volontairement conservé pour MAIOS V0 afin de garantir un bootstrap stable. Prisma 7 pourra être réévalué plus tard, après stabilisation du noyau métier.
In restricted sandboxes, smoke:audit, smoke:documents or smoke:ui may report EPERM for local HTTP connections. This is an environment limitation. In normal local development, these smoke scripts must validate real HTTP responses.

## Local URLs

- Dashboard: `http://localhost:3001`
- API: `http://localhost:4000`
- Swagger: `http://localhost:4000/docs`
- Health: `http://localhost:4000/health`

## Dashboard URLs

- Dashboard Home: `http://localhost:3001`
- Projects: `http://localhost:3001/projects`
- Companies: `http://localhost:3001/companies`
- Contacts: `http://localhost:3001/contacts`
- Tasks: `http://localhost:3001/tasks`
- Decisions: `http://localhost:3001/decisions`
- Audit Logs: `http://localhost:3001/audit-logs`
- Documents: `http://localhost:3001/documents`
- Request Briefs: `http://localhost:3001/request-briefs`
- Market Briefs: `http://localhost:3001/market-briefs`
- Concept Notes: `http://localhost:3001/concept-notes`
- Markdown exports are available from each detail page via a direct `.md` link.

The dashboard supports create, read and minimal update for MAIOS Core resources.
The dashboard supports create, read, minimal update and archive/delete actions for MAIOS Core resources.
Audit Logs are visible in the dashboard to keep MAIOS V0 traceable.
Documents V0 are metadata records only. File upload, parsing, object storage and OCR are intentionally out of scope for this phase.
The V0 seed includes at least one Document so the Documents flow is visible from day one.
PULSE/NOVA V0 are structured strategic records only. AI generation, agents, scraping and advanced research workflows are intentionally out of scope for this phase.
Intake V0 is the entry layer before PULSE/NOVA. RequestBrief represents the need before market analysis or concept design.
Projects can be used as the linking layer between RequestBriefs, MarketBriefs and ConceptNotes.
Markdown exports provide controlled, non-AI deliverables for RequestBriefs, MarketBriefs, ConceptNotes and Projects.
List pages support simple search and status filters for operational navigation.
