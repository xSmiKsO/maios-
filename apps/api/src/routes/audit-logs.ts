import type { FastifyInstance } from "fastify";
import { prisma } from "@maios/database";
import { idSchema } from "@maios/shared";

export async function registerAuditLogRoutes(app: FastifyInstance) {
  app.get("/audit-logs", async (request) => {
    const query = request.query as { entityType?: string; entityId?: string; action?: string; limit?: string };
    const take = Math.min(Number(query.limit ?? 100), 100);

    return prisma.auditLog.findMany({
      take,
      orderBy: { createdAt: "desc" },
      where: {
        ...(query.entityType ? { objectType: query.entityType as never } : {}),
        ...(query.entityId ? { objectId: query.entityId } : {}),
        ...(query.action ? { action: query.action } : {}),
      },
      include: {
        actor: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, title: true } },
        company: { select: { id: true, name: true } },
      },
    });
  });

  app.get("/audit-logs/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const log = await prisma.auditLog.findUnique({
      where: { id },
      include: {
        actor: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, title: true } },
        company: { select: { id: true, name: true } },
      },
    });

    if (!log) {
      return reply.code(404).send({ error: "Audit log not found" });
    }

    return log;
  });
}

function zParams(params: unknown) {
  const parsed = idSchema.parse((params as { id?: unknown }).id);
  return { id: parsed };
}
