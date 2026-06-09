import type { FastifyInstance } from "fastify";
import { Prisma, prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createProjectSchema, idSchema, updateProjectSchema } from "@maios/shared";
import { buildProjectMarkdown } from "./export-markdown.js";
import { parseListQuery } from "./list-query.js";

export async function registerProjectRoutes(app: FastifyInstance) {
  app.get("/projects", async (request) => {
    const query = parseListQuery(request.query);
    const where = buildWhere(query);

    return prisma.project.findMany({
      take: query.limit,
      orderBy: { createdAt: "desc" },
      where,
      include: {
        _count: {
          select: {
            companies: true,
            tasks: true,
            decisions: true,
            documents: true,
            requestBriefs: true,
          },
        },
      },
    });
  });

  app.get("/projects/:id/export.md", async (request, reply) => {
    const { id } = zParams(request.params);

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        requestBriefs: {
          orderBy: { createdAt: "desc" },
          select: { id: true, title: true, status: true },
        },
        marketBriefs: {
          orderBy: { createdAt: "desc" },
          select: { id: true, title: true, status: true },
        },
        conceptNotes: {
          orderBy: { createdAt: "desc" },
          select: { id: true, title: true, status: true },
        },
      },
    });

    if (!project) {
      return reply.code(404).send({ error: "Project not found" });
    }

    return reply.type("text/markdown; charset=utf-8").send(buildProjectMarkdown(project));
  });

  app.get("/projects/:id", async (request, reply) => {
    const { id } = zParams(request.params);

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        eventEditions: true,
        companies: { include: { company: true } },
        tasks: true,
        decisions: true,
        documents: true,
        marketBriefs: true,
        conceptNotes: true,
        requestBriefs: true,
      },
    });

    if (!project) {
      return reply.code(404).send({ error: "Project not found" });
    }

    return project;
  });

  app.post("/projects", async (request, reply) => {
    const input = createProjectSchema.parse(request.body);
    const project = await prisma.project.create({ data: input });

    await writeAuditLog({
      action: "PROJECT_CREATED",
      objectType: "PROJECT",
      objectId: project.id,
      after: project,
      projectId: project.id,
    });

    return reply.code(201).send(project);
  });

  app.patch("/projects/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const input = updateProjectSchema.parse(request.body);

    const before = await prisma.project.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Project not found" });
    }

    const after = await prisma.project.update({
      where: { id },
      data: input,
    });

    await writeAuditLog({
      action: "PROJECT_UPDATED",
      objectType: "PROJECT",
      objectId: id,
      before,
      after,
      projectId: id,
    });

    return after;
  });

  app.delete("/projects/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const before = await prisma.project.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Project not found" });
    }

    const after = await prisma.project.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });

    await writeAuditLog({
      action: "PROJECT_DELETED",
      objectType: "PROJECT",
      objectId: id,
      before,
      after,
      projectId: id,
    });

    return reply.code(204).send();
  });
}

function zParams(params: unknown) {
  const parsed = idSchema.parse((params as { id?: unknown }).id);
  return { id: parsed };
}

function buildWhere(query: ReturnType<typeof parseListQuery>) {
  const conditions = [];

  if (query.status) {
    conditions.push({ status: query.status });
  }

  if (query.q) {
    conditions.push({
      OR: [
        { title: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { description: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { source: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { nextAction: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
      ],
    });
  }

  return conditions.length ? { AND: conditions } : undefined;
}
