# MAIOS V0 Starter

MAIOS — Meristina AI Operation System.

Ce starter est volontairement pragmatique :

- un monorepo `pnpm` ;
- une API Fastify ;
- une base PostgreSQL via Prisma ;
- un dashboard Next.js minimal ;
- un worker BullMQ ;
- des packages partagés ;
- des docs IA, sécurité et architecture.

## Objectif V0

Construire le noyau minimal autour de :

- Project / Event ;
- Company ;
- Contact ;
- Document ;
- Task ;
- Decision ;
- AuditLog ;
- MarketBrief ;
- ConceptNote.

## Intake First

MAIOS adopte un principe "Intake First" :

- on ne passe pas directement d'une idée à une solution ;
- toute initiative commence par la compréhension et la qualification du besoin ;
- le futur objet métier d'entrée sera `RequestBrief` ;
- `RequestBrief` représente la demande ou l'idée avant `MarketBrief`, `ConceptNote`, `ResearchFinding`, `ResearchNote`, `StrategyMemo` ou `ExecutiveBrief` ;
- aucun workflow PULSE, NOVA, MEXA ou MERLIN ne doit démarrer sans `RequestBrief` ou besoin qualifié équivalent.

Roadmap cible :

`MAIOS V0.1 Stable → INTAKE V1 → PULSE V1 → NOVA V1 → MEXA V1 → MERLIN V1`

Responsabilités :

- `RequestBrief` = comprendre le besoin ;
- `MarketBrief` = comprendre le marché ;
- `ConceptNote` = concevoir l'opportunité ;
- `ResearchFinding` / `ResearchNote` = collecter et structurer les preuves ;
- `StrategyMemo` / `ExecutiveBrief` = formuler les recommandations.

## Installation

```bash
corepack enable
corepack prepare pnpm@10.0.0 --activate
pnpm install
cp .env.example .env
pnpm db:generate
pnpm db:migrate
pnpm dev
```

## Services

```txt
apps/api       API Fastify + OpenAPI
apps/dashboard UI Next.js
apps/worker    Jobs BullMQ
packages/database Prisma + PostgreSQL
packages/shared Types, enums, Zod schemas
packages/ai    Model gateway simple
packages/security Audit helpers
```

## Scripts utiles

```bash
pnpm dev             lance API + dashboard + worker
pnpm build           build tous les packages/apps
pnpm lint            lint tous les workspaces
pnpm typecheck       vérification TypeScript
pnpm db:generate     génère Prisma Client
pnpm db:migrate      migration locale Prisma
pnpm db:studio       ouvre Prisma Studio
pnpm db:seed         seed de base
```

## Principe d'architecture

Le code est modulaire, mais l'exécution reste simple : une API, une base, un worker, un dashboard.

Pas de microservices, pas de multi-agent autonome, pas de Kubernetes, pas de data lake.


## Setup

Voir `docs/setup.md` pour les prérequis et le cas des environnements sans réseau.

## Prisma 7 / local bootstrap notes

The root scripts load `.env` with `dotenv-cli`, so prefer running database and dev commands from the repo root:

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

PostgreSQL is exposed on host port `5433` to avoid conflicts with a local PostgreSQL already using `5432`.

If you previously started the old Docker volume and no migration has been applied yet, reset the local dev database once:

```bash
docker compose down -v
docker compose up -d
pnpm db:migrate
pnpm db:seed
```

Do not run `docker compose down -v` after real data exists unless you intentionally want to delete the local database volume.
