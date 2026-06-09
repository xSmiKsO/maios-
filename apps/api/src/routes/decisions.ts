import type { FastifyInstance } from "fastify";
import { prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createDecisionSchema, idSchema, updateDecisionSchema } from "@maios/shared";

export async function registerDecisionRoutes(app: FastifyInstance) {
  app.get("/decisions", async (request) => {
    const query = request.query as { limit?: string };
    const take = Math.min(Number(query.limit ?? 50), 100);

    return prisma.decision.findMany({
      take,
      orderBy: { createdAt: "desc" },
      include: {
        project: true,
      },
    });
  });

  app.get("/decisions/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const decision = await prisma.decision.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!decision) {
      return reply.code(404).send({ error: "Decision not found" });
    }

    return decision;
  });

  app.post("/decisions", async (request, reply) => {
    const input = createDecisionSchema.parse(request.body);
    const decision = await prisma.decision.create({ data: input });

    await writeAuditLog({
      action: "DECISION_CREATED",
      objectType: "DECISION",
      objectId: decision.id,
      after: decision,
      projectId: decision.projectId,
    });

    return reply.code(201).send(decision);
  });

  app.patch("/decisions/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const input = updateDecisionSchema.parse(request.body);

    const before = await prisma.decision.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Decision not found" });
    }

    const after = await prisma.decision.update({ where: { id }, data: input });

    await writeAuditLog({
      action: "DECISION_UPDATED",
      objectType: "DECISION",
      objectId: id,
      before,
      after,
      projectId: after.projectId,
    });

    return after;
  });

  app.delete("/decisions/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const before = await prisma.decision.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Decision not found" });
    }

    await prisma.decision.delete({ where: { id } });

    await writeAuditLog({
      action: "DECISION_DELETED",
      objectType: "DECISION",
      objectId: id,
      before,
      projectId: before.projectId,
    });

    return reply.code(204).send();
  });
}

function zParams(params: unknown) {
  const parsed = idSchema.parse((params as { id?: unknown }).id);
  return { id: parsed };
}
