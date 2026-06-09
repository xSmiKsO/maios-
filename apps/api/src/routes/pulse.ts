import type { FastifyInstance } from "fastify";
import { Prisma, prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createMarketBriefSchema } from "@maios/shared";

export async function registerPulseRoutes(app: FastifyInstance) {
  app.get("/pulse/market-briefs", async () => {
    return prisma.marketBrief.findMany({
      orderBy: { updatedAt: "desc" },
      include: { project: true },
    });
  });

  app.post("/pulse/market-briefs", async (request, reply) => {
    const input = createMarketBriefSchema.parse(request.body);
    const { ownerId: _ownerId, projectId: _projectId, ...data } = input;
    const brief = await prisma.marketBrief.create({
      data: {
        ...data,
        pestel: toJsonValue(data.pestel),
        keyTrends: toJsonValue(data.keyTrends),
        sources: data.sources ? toJsonValue(data.sources) : undefined,
      },
    });

    await writeAuditLog({
      action: "MARKET_BRIEF_CREATED",
      objectType: "MARKET_BRIEF",
      objectId: brief.id,
      after: brief,
      projectId: brief.projectId,
    });

    return reply.code(201).send(brief);
  });
}

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
