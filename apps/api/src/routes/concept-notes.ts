import type { FastifyInstance } from "fastify";
import { Prisma, prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createConceptNoteSchema, idSchema, updateConceptNoteSchema } from "@maios/shared";
import { buildConceptNoteMarkdown } from "./export-markdown.js";
import { parseListQuery } from "./list-query.js";

export async function registerConceptNoteRoutes(app: FastifyInstance) {
  app.get("/concept-notes", async (request) => {
    const query = parseListQuery(request.query);
    const where = buildWhere(query);
    return prisma.conceptNote.findMany({
      take: query.limit,
      orderBy: { createdAt: "desc" },
      where,
      include: {
        project: { select: { id: true, title: true } },
      },
    });
  });

  app.get("/concept-notes/:id/export.md", async (request, reply) => {
    const { id } = zParams(request.params);
    const note = await prisma.conceptNote.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, title: true } },
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    if (!note) {
      return reply.code(404).send({ error: "Concept note not found" });
    }

    return reply.type("text/markdown; charset=utf-8").send(buildConceptNoteMarkdown(note));
  });

  app.get("/concept-notes/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const note = await prisma.conceptNote.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, title: true } },
      },
    });

    if (!note) {
      return reply.code(404).send({ error: "Concept note not found" });
    }

    return note;
  });

  app.post("/concept-notes", async (request, reply) => {
    const input = createConceptNoteSchema.parse(request.body);
    const { ownerId, projectId, personas, sponsorFit, mediaFit, hypotheses, ...data } = input;
    const note = await prisma.conceptNote.create({
      data: {
        ...data,
        ...(ownerId ? { ownerId } : {}),
        ...(projectId ? { projectId } : {}),
        ...(personas !== undefined ? { personas: toJsonValue(personas) } : {}),
        ...(sponsorFit !== undefined ? { sponsorFit: toJsonValue(sponsorFit) } : {}),
        ...(mediaFit !== undefined ? { mediaFit: toJsonValue(mediaFit) } : {}),
        ...(hypotheses !== undefined ? { hypotheses: toJsonValue(hypotheses) } : {}),
      },
    });

    await writeAuditLog({
      action: "CONCEPT_NOTE_CREATED",
      objectType: "CONCEPT_NOTE",
      objectId: note.id,
      after: note,
      projectId: note.projectId,
    });

    return reply.code(201).send(note);
  });

  app.patch("/concept-notes/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const input = updateConceptNoteSchema.parse(request.body);
    const { ownerId, projectId, personas, sponsorFit, mediaFit, hypotheses, ...data } = input;

    const before = await prisma.conceptNote.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Concept note not found" });
    }

    const after = await prisma.conceptNote.update({
      where: { id },
      data: {
        ...data,
        ...(ownerId ? { ownerId } : {}),
        ...(projectId ? { projectId } : {}),
        ...(personas !== undefined ? { personas: toJsonValue(personas) } : {}),
        ...(sponsorFit !== undefined ? { sponsorFit: toJsonValue(sponsorFit) } : {}),
        ...(mediaFit !== undefined ? { mediaFit: toJsonValue(mediaFit) } : {}),
        ...(hypotheses !== undefined ? { hypotheses: toJsonValue(hypotheses) } : {}),
      },
    });

    await writeAuditLog({
      action: "CONCEPT_NOTE_UPDATED",
      objectType: "CONCEPT_NOTE",
      objectId: id,
      before,
      after,
      projectId: after.projectId,
    });

    return after;
  });

  app.delete("/concept-notes/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const before = await prisma.conceptNote.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Concept note not found" });
    }

    const after = await prisma.conceptNote.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });

    await writeAuditLog({
      action: "CONCEPT_NOTE_DELETED",
      objectType: "CONCEPT_NOTE",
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
        { concept: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { storytelling: { contains: query.q, mode: Prisma.QueryMode.insensitive } },
        { project: { is: { title: { contains: query.q, mode: Prisma.QueryMode.insensitive } } } },
      ],
    });
  }

  return conditions.length ? { AND: conditions } : undefined;
}
