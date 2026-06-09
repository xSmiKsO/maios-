import { execFileSync } from "node:child_process";

const sql = `
INSERT INTO "User" ("id","email","name","role","createdAt","updatedAt")
VALUES ('00000000-0000-0000-0000-000000000001', 'admin@meristina.local', 'MAIOS Admin', 'ADMIN', now(), now())
ON CONFLICT ("email") DO UPDATE SET
  "name" = EXCLUDED."name",
  "role" = EXCLUDED."role",
  "updatedAt" = now();

INSERT INTO "Project" ("id","title","kind","description","source","status","lifecycleStage","confidenceScore","nextAction","ownerId","createdAt","updatedAt")
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'MAIOS V0 Launch',
  'INTERNAL',
  'Initial technical project for MAIOS core.',
  'seed',
  'ACTIVE',
  'DISCOVERED',
  80,
  'Valider l''architecture V0 et lancer le premier sprint.',
  '00000000-0000-0000-0000-000000000001',
  now(),
  now()
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Company" ("id","name","country","city","sector","source","status","lifecycleStage","confidenceScore","relevanceScore","ownerId","createdAt","updatedAt")
VALUES (
  '00000000-0000-0000-0000-000000000003',
  'Meristina Group',
  'Morocco',
  'Casablanca',
  'Events / B2B / Media / Tourism',
  'seed',
  'ACTIVE',
  'VALIDATED',
  95,
  100,
  '00000000-0000-0000-0000-000000000001',
  now(),
  now()
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ProjectCompany" ("id","projectId","companyId","role","fitScore","createdAt")
VALUES (
  '00000000-0000-0000-0000-000000000004',
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000003',
  'owner',
  100,
  now()
)
ON CONFLICT ("projectId", "companyId") DO NOTHING;

INSERT INTO "Task" ("id","title","description","state","priority","status","lifecycleStage","ownerId","projectId","createdAt","updatedAt")
VALUES (
  '00000000-0000-0000-0000-000000000005',
  'Vérifier le bootstrap local',
  'Valider que PostgreSQL, Prisma, Fastify et le dashboard démarrent correctement.',
  'TODO',
  'HIGH',
  'ACTIVE',
  'DISCOVERED',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  now(),
  now()
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Contact" ("id","companyId","firstName","lastName","fullName","email","phone","jobTitle","source","status","lifecycleStage","confidenceScore","nextAction","ownerId","createdAt","updatedAt")
VALUES (
  '00000000-0000-0000-0000-000000000006',
  '00000000-0000-0000-0000-000000000003',
  'Amina',
  'El Idrissi',
  'Amina El Idrissi',
  'amina.elidrissi@meristina.local',
  '+212600000000',
  'Operations Lead',
  'seed',
  'ACTIVE',
  'CONTACT_READY',
  90,
  'Planifier un point de validation du bootstrap local.',
  '00000000-0000-0000-0000-000000000001',
  now(),
  now()
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Decision" ("id","title","context","decision","rationale","status","source","ownerId","projectId","createdAt","updatedAt")
VALUES (
  '00000000-0000-0000-0000-000000000007',
  'Stabiliser MAIOS V0 sur Prisma 6',
  'Bootstrap local et socle technique.',
  'Conserver Prisma 6 jusqu''à la stabilisation complète du noyau V0.',
  'Prisma 6 permet un démarrage local reproductible avec les migrations et le seed.',
  'APPROVED',
  'seed',
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000002',
  now(),
  now()
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "Document" ("id","title","type","url","source","status","lifecycleStage","confidenceScore","projectId","companyId","metadata","ownerId","createdAt","updatedAt")
VALUES (
  '00000000-0000-0000-0000-000000000008',
  'MAIOS V0 Architecture Note',
  'BRIEF',
  'https://example.com/maios-v0-architecture-note',
  'seed',
  'ACTIVE',
  'DISCOVERED',
  80,
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000003',
  '{"seed":true,"phase":"v0"}'::jsonb,
  '00000000-0000-0000-0000-000000000001',
  now(),
  now()
)
ON CONFLICT ("id") DO NOTHING;
`;

execFileSync(
  "docker",
  ["exec", "-i", "maios-postgres", "psql", "-U", "maios", "-d", "maios"],
  { input: sql, stdio: ["pipe", "inherit", "inherit"] },
);
