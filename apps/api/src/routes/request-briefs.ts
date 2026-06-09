import type { FastifyInstance } from "fastify";
import { Prisma, prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { idSchema, createRequestBriefSchema, updateRequestBriefSchema } from "@maios/shared";
import { buildRequestBriefMarkdown } from "./export-markdown.js";
import { parseListQuery } from "./list-query.js";

export async function registerRequestBriefRoutes(app: FastifyInstance) {
  app.get("/request-briefs", async (request) => {
    const query = parseListQuery(request.query);
    const where = buildWhere(query);
    return prisma.requestBrief.findMany({
      take: query.limit,
      orderBy: { createdAt: "desc" },
      where,
      include: {
        project: { select: { id: true, title: true } },
      },
    });
  });

  app.get("/request-briefs/:id/export.md", async (request, reply) => {
    const { id } = zParams(request.params);
    const requestBrief = await prisma.requestBrief.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, title: true } },
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    if (!requestBrief) {
      return reply.code(404).send({ error: "Request brief not found" });
    }

    return reply
      .type("text/markdown; charset=utf-8")
      .send(buildRequestBriefMarkdown(requestBrief));
  });

  app.get("/request-briefs/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const requestBrief = await prisma.requestBrief.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, title: true } },
      },
    });

    if (!requestBrief) {
      return reply.code(404).send({ error: "Request brief not found" });
    }

    return requestBrief;
  });

  app.post("/request-briefs", async (request, reply) => {
    const input = createRequestBriefSchema.parse(request.body);
    const { ownerId, projectId, expectedDeliverables, constraints, assumptions, ...data } = input;
    const requestBrief = await prisma.requestBrief.create({
      data: {
        ...data,
        ...(ownerId ? { ownerId } : {}),
        ...(projectId ? { projectId } : {}),
        ...(expectedDeliverables !== undefined ? { expectedDeliverables: toJsonValue(expectedDeliverables) } : {}),
        ...(constraints !== undefined ? { constraints: toJsonValue(constraints) } : {}),
        ...(assumptions !== undefined ? { assumptions: toJsonValue(assumptions) } : {}),
      },
    });

    await writeAuditLog({
      action: "REQUEST_BRIEF_CREATED",
      objectType: "REQUEST_BRIEF",
      objectId: requestBrief.id,
      after: requestBrief,
      projectId: requestBrief.projectId,
    });

    return reply.code(201).send(requestBrief);
  });

  app.patch("/request-briefs/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const input = updateRequestBriefSchema.parse(request.body);
    const { ownerId, projectId, expectedDeliverables, constraints, assumptions, ...data } = input;

    const before = await prisma.requestBrief.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Request brief not found" });
    }

    const after = await prisma.requestBrief.update({
      where: { id },
      data: {
        ...data,
        ...(ownerId ? { ownerId } : {}),
        ...(projectId ? { projectId } : {}),
        ...(expectedDeliverables !== undefined ? { expectedDeliverables: toJsonValue(expectedDeliverables) } : {}),
        ...(constraints !== undefined ? { constraints: toJsonValue(constraints) } : {}),
        ...(assumptions !== undefined ? { assumptions: toJsonValue(assumptions) } : {}),
      },
    });

    await writeAuditLog({
      action: "REQUEST_BRIEF_UPDATED",
      objectType: "REQUEST_BRIEF",
      objectId: id,
      before,
      after,
      projectId: after.projectId,
    });

    return after;
  });

  app.delete("/request-briefs/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const before = await prisma.requestBrief.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Request brief not found" });
    }

    const after = await prisma.requestBrief.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });

    await writeAuditLog({
      action: "REQUEST_BRIEF_DELETED",
      objectType: "REQUEST_BRIEF",
      objectId: id,
      before,
      after,
      projectId: before.projectId,
    });

    return reply.code(204).send();
  });
}

function zParams(params: unknown) {
  const parsed = idSchema.parse((params as { id?: unknown }).id);
  return { id: parsed };
}

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function buildWhere(query: ReturnType<typeof parseListQuery>) {
  const conditions = [];

  if (query.projectId) {
    conditions.push({ projectId: query.projectId });
  }

  if (query.status) {
    conditions.push({ status: query.status });
  }

  if (query.q) {
    conditions.push({
      OR: [
        { title: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { requestType: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { clientType: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { industry: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { geography: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { objective: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { targetAudience: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { source: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { project: { is: { title: { contains: query.q, mode: Prisma.QueryMode.insensitive } } } },
      ],
    });
  }

  return conditions.length ? { AND: conditions } : undefined;
}
