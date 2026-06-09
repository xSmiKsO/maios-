import Fastify from "fastify";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { prisma } from "@maios/database";
import { registerProjectRoutes } from "./routes/projects.js";
import { registerCompanyRoutes } from "./routes/companies.js";
import { registerContactRoutes } from "./routes/contacts.js";
import { registerTaskRoutes } from "./routes/tasks.js";
import { registerDecisionRoutes } from "./routes/decisions.js";
import { registerDocumentRoutes } from "./routes/documents.js";
import { registerAuditLogRoutes } from "./routes/audit-logs.js";
import { registerRequestBriefRoutes } from "./routes/request-briefs.js";
import { registerPulseRoutes } from "./routes/pulse.js";
import { registerNovaRoutes } from "./routes/nova.js";
import { registerMarketBriefRoutes } from "./routes/market-briefs.js";
import { registerConceptNoteRoutes } from "./routes/concept-notes.js";

const app = Fastify({ logger: true });

await app.register(cors, {
  origin: process.env.CORS_ORIGIN ?? true,
});

await app.register(swagger, {
  openapi: {
    info: {
      title: "MAIOS API",
      version: "0.1.0",
    },
  },
});

await app.register(swaggerUi, {
  routePrefix: "/docs",
});

app.get("/health", async () => {
  await prisma.$queryRaw`SELECT 1`;
  return {
    ok: true,
    service: "maios-api",
    time: new Date().toISOString(),
  };
});

await registerProjectRoutes(app);
await registerCompanyRoutes(app);
await registerContactRoutes(app);
await registerTaskRoutes(app);
await registerDecisionRoutes(app);
await registerDocumentRoutes(app);
await registerAuditLogRoutes(app);
await registerRequestBriefRoutes(app);
await registerMarketBriefRoutes(app);
await registerConceptNoteRoutes(app);
await registerPulseRoutes(app);
await registerNovaRoutes(app);

const host = process.env.API_HOST ?? "0.0.0.0";
const port = Number(process.env.API_PORT ?? 4000);

try {
  await app.listen({ host, port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
