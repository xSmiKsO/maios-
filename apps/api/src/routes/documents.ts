import type { FastifyInstance } from "fastify";
import { prisma, type Prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createDocumentSchema, idSchema, updateDocumentSchema } from "@maios/shared";

export async function registerDocumentRoutes(app: FastifyInstance) {
  app.get("/documents", async () => {
    return prisma.document.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        project: { select: { id: true, title: true } },
        company: { select: { id: true, name: true } },
      },
    });
  });

  app.get("/documents/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, title: true } },
        company: { select: { id: true, name: true } },
      },
    });

    if (!document) {
      return reply.code(404).send({ error: "Document not found" });
    }

    return document;
  });

  app.post("/documents", async (request, reply) => {
    const input = createDocumentSchema.parse(request.body);
    const { ownerId: _ownerId, projectId, companyId, metadata, ...data } = input;
    const serializedMetadata = toInputJson(metadata);
    const document = await prisma.document.create({
      data: {
        ...data,
        ...(serializedMetadata === undefined ? {} : { metadata: serializedMetadata }),
        ...(projectId ? { project: { connect: { id: projectId } } } : {}),
        ...(companyId ? { company: { connect: { id: companyId } } } : {}),
      },
    });

    await writeAuditLog({
      action: "DOCUMENT_CREATED",
      objectType: "DOCUMENT",
      objectId: document.id,
      after: document,
      projectId: document.projectId,
      companyId: document.companyId,
    });

    return reply.code(201).send(document);
  });

  app.patch("/documents/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const input = updateDocumentSchema.parse(request.body);
    const { ownerId: _ownerId, projectId, companyId, metadata, ...data } = input;
    const serializedMetadata = toInputJson(metadata);

    const before = await prisma.document.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Document not found" });
    }

    const after = await prisma.document.update({
      where: { id },
      data: {
        ...data,
        ...(serializedMetadata === undefined ? {} : { metadata: serializedMetadata }),
        ...(projectId ? { project: { connect: { id: projectId } } } : {}),
        ...(companyId ? { company: { connect: { id: companyId } } } : {}),
      },
    });

    await writeAuditLog({
      action: "DOCUMENT_UPDATED",
      objectType: "DOCUMENT",
      objectId: id,
      before,
      after,
      projectId: after.projectId,
      companyId: after.companyId,
    });

    return after;
  });

  app.delete("/documents/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const before = await prisma.document.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Document not found" });
    }

    const after = await prisma.document.update({
      where: { id },
      data: {
        status: "ARCHIVED",
        archivedAt: new Date(),
      },
    });

    await writeAuditLog({
      action: "DOCUMENT_DELETED",
      objectType: "DOCUMENT",
      objectId: id,
      before,
      after,
      projectId: before.projectId,
      companyId: before.companyId,
    });

    return reply.code(204).send();
  });
}

function zParams(params: unknown) {
  const parsed = idSchema.parse((params as { id?: unknown }).id);
  return { id: parsed };
}

function toInputJson(value: Record<string, unknown> | undefined): Prisma.InputJsonValue | undefined {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
