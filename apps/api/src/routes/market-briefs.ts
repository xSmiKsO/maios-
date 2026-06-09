import type { FastifyInstance } from "fastify";
import { Prisma, prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createMarketBriefSchema, idSchema, updateMarketBriefSchema } from "@maios/shared";
import { buildMarketBriefMarkdown } from "./export-markdown.js";
import { parseListQuery } from "./list-query.js";

export async function registerMarketBriefRoutes(app: FastifyInstance) {
  app.get("/market-briefs", async (request) => {
    const query = parseListQuery(request.query);
    const where = buildWhere(query);
    return prisma.marketBrief.findMany({
      take: query.limit,
      orderBy: { createdAt: "desc" },
      where,
      include: {
        project: { select: { id: true, title: true } },
      },
    });
  });

  app.get("/market-briefs/:id/export.md", async (request, reply) => {
    const { id } = zParams(request.params);
    const brief = await prisma.marketBrief.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, title: true } },
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    if (!brief) {
      return reply.code(404).send({ error: "Market brief not found" });
    }

    return reply.type("text/markdown; charset=utf-8").send(buildMarketBriefMarkdown(brief));
  });

  app.get("/market-briefs/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const brief = await prisma.marketBrief.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, title: true } },
      },
    });

    if (!brief) {
      return reply.code(404).send({ error: "Market brief not found" });
    }

    return brief;
  });

  app.post("/market-briefs", async (request, reply) => {
    const input = createMarketBriefSchema.parse(request.body);
    const { ownerId, projectId, pestel, keyTrends, sources, ...data } = input;
    const brief = await prisma.marketBrief.create({
      data: {
        ...data,
        ...(ownerId ? { ownerId } : {}),
        ...(projectId ? { projectId } : {}),
        pestel: toJsonValue(pestel),
        keyTrends: toJsonValue(keyTrends),
        ...(sources ? { sources: toJsonValue(sources) } : {}),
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

  app.patch("/market-briefs/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const input = updateMarketBriefSchema.parse(request.body);
    const { ownerId, projectId, pestel, keyTrends, sources, ...data } = input;

    const before = await prisma.marketBrief.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Market brief not found" });
    }

    const after = await prisma.marketBrief.update({
      where: { id },
      data: {
        ...data,
        ...(ownerId ? { ownerId } : {}),
        ...(projectId ? { projectId } : {}),
        ...(pestel !== undefined ? { pestel: toJsonValue(pestel) } : {}),
        ...(keyTrends !== undefined ? { keyTrends: toJsonValue(keyTrends) } : {}),
        ...(sources !== undefined ? { sources: toJsonValue(sources) } : {}),
      },
    });

    await writeAuditLog({
      action: "MARKET_BRIEF_UPDATED",
      objectType: "MARKET_BRIEF",
      objectId: id,
      before,
      after,
      projectId: after.projectId,
    });

    return after;
  });

  app.delete("/market-briefs/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const before = await prisma.marketBrief.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Market brief not found" });
    }

    const after = await prisma.marketBrief.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });

    await writeAuditLog({
      action: "MARKET_BRIEF_DELETED",
      objectType: "MARKET_BRIEF",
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
        { market: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { recommendation: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { project: { is: { title: { contains: query.q, mode: Prisma.QueryMode.insensitive } } } },
      ],
    });
  }

  return conditions.length ? { AND: conditions } : undefined;
}
