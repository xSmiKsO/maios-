import type { FastifyInstance } from "fastify";
import { Prisma, prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createConceptNoteSchema } from "@maios/shared";

export async function registerNovaRoutes(app: FastifyInstance) {
  app.get("/nova/concept-notes", async () => {
    return prisma.conceptNote.findMany({
      orderBy: { updatedAt: "desc" },
      include: { project: true },
    });
  });

  app.post("/nova/concept-notes", async (request, reply) => {
    const input = createConceptNoteSchema.parse(request.body);
    const { ownerId: _ownerId, projectId: _projectId, ...data } = input;
    const note = await prisma.conceptNote.create({
      data: {
        ...data,
        personas: data.personas ? toJsonValue(data.personas) : undefined,
        sponsorFit: data.sponsorFit ? toJsonValue(data.sponsorFit) : undefined,
        mediaFit: data.mediaFit ? toJsonValue(data.mediaFit) : undefined,
        hypotheses: data.hypotheses ? toJsonValue(data.hypotheses) : undefined,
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
}

function toJsonValue(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
