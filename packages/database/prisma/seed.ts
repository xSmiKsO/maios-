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

INSERT INTO "MarketBrief" ("id","projectId","title","market","pestel","keyTrends","opportunityScore","recommendation","sources","confidenceScore","status","ownerId","createdAt","updatedAt")
VALUES (
  '00000000-0000-0000-0000-000000000009',
  '00000000-0000-0000-0000-000000000002',
  'Morocco B2B Events Market — V0',
  'Morocco',
  '{"political":"Stable local market for initial V0 positioning","economic":"Events and B2B activation remain relevant","social":"Growing appetite for professional networking","technological":"Remote-first research tools are available","legal":"Standard local compliance applies"}'::jsonb,
  '[{"trend":"B2B events","direction":"increasing"},{"trend":"business tourism","direction":"emerging"}]'::jsonb,
  78,
  'Position MAIOS as a pragmatic operating system for B2B and event-centric workflow validation.',
  '[{"label":"Internal seed","url":"https://example.com/internal-seed"}]'::jsonb,
  82,
  'ACTIVE',
  '00000000-0000-0000-0000-000000000001',
  now(),
  now()
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ConceptNote" ("id","projectId","title","concept","personas","storytelling","sponsorFit","mediaFit","hypotheses","confidenceScore","status","ownerId","createdAt","updatedAt")
VALUES (
  '00000000-0000-0000-0000-000000000010',
  '00000000-0000-0000-0000-000000000002',
  'Meristina Business Forum — V0 Concept',
  'A simple concept note for a flagship business forum to validate the PULSE/NOVA planning flow.',
  '[{"name":"Event Director","need":"A clear concept with minimal execution risk"},{"name":"Sponsor Manager","need":"A commercial package that is easy to explain"}]'::jsonb,
  'Position the forum as a lightweight strategic event concept that can be iterated quickly.',
  '[{"criterion":"Brand visibility","score":8},{"criterion":"Lead generation","score":7}]'::jsonb,
  '[{"channel":"LinkedIn","fit":"high"},{"channel":"Press","fit":"medium"}]'::jsonb,
  '[{"name":"A concise concept increases alignment"},{"name":"A visible sponsor story improves adoption"}]'::jsonb,
  84,
  'ACTIVE',
  '00000000-0000-0000-0000-000000000001',
  now(),
  now()
)
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "RequestBrief" ("id","projectId","title","requestType","clientType","industry","geography","objective","targetAudience","initialIdea","clarifiedNeed","expectedDeliverables","constraints","assumptions","budgetRange","timeline","source","status","confidenceScore","ownerId","createdAt","updatedAt")
VALUES (
  '00000000-0000-0000-0000-000000000011',
  '00000000-0000-0000-0000-000000000002',
  'Meristina Business Forum — Initial Request',
  'EVENT_CONCEPT',
  'Internal',
  'Events / B2B / Media / Tourism',
  'Morocco',
  'Clarify the initial request before market research or concept design.',
  'Meristina leadership',
  'A business forum idea that may need validation and qualification.',
  'A structured brief that can guide PULSE, NOVA and future research work.',
  '{"format":"brief","outputs":["qualified need","next steps"]}'::jsonb,
  '{"budget":"not yet defined","timing":"to be confirmed"}'::jsonb,
  '{"assumption":"The request should be qualified before solutioning"}'::jsonb,
  'TBD',
  'Q3 2026',
  'seed',
  'NEEDS_REVIEW',
  85,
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
