# MAIOS Testing Policy

## Minimum tests before merging

- TypeScript typecheck passes.
- API routes validate inputs with Zod.
- Prisma schema validates.
- Any new critical workflow has a basic test or manual test note.

## Manual smoke test V0

1. Start PostgreSQL and Redis.
2. Run `pnpm install`.
3. Run `pnpm db:migrate`.
4. Run `pnpm db:seed`.
5. Run `pnpm dev`.
6. Open dashboard at `http://localhost:3000`.
7. Check API health at `http://localhost:4000/health`.
8. Create a project through API.
9. Create a company through API.
10. Check Prisma Studio.
