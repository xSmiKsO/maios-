import type { FastifyInstance } from "fastify";
import { prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createContactSchema, idSchema, updateContactSchema } from "@maios/shared";

export async function registerContactRoutes(app: FastifyInstance) {
  app.get("/contacts", async (request) => {
    const query = request.query as { limit?: string };
    const take = Math.min(Number(query.limit ?? 50), 100);

    return prisma.contact.findMany({
      take,
      orderBy: { createdAt: "desc" },
      include: {
        company: true,
      },
    });
  });

  app.get("/contacts/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const contact = await prisma.contact.findUnique({
      where: { id },
      include: { company: true },
    });

    if (!contact) {
      return reply.code(404).send({ error: "Contact not found" });
    }

    return contact;
  });

  app.post("/contacts", async (request, reply) => {
    const input = createContactSchema.parse(request.body);
    const contact = await prisma.contact.create({ data: input });

    await writeAuditLog({
      action: "CONTACT_CREATED",
      objectType: "CONTACT",
      objectId: contact.id,
      after: contact,
      companyId: contact.companyId,
    });

    return reply.code(201).send(contact);
  });

  app.patch("/contacts/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const input = updateContactSchema.parse(request.body);

    const before = await prisma.contact.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Contact not found" });
    }

    const after = await prisma.contact.update({ where: { id }, data: input });

    await writeAuditLog({
      action: "CONTACT_UPDATED",
      objectType: "CONTACT",
      objectId: id,
      before,
      after,
      companyId: after.companyId,
    });

    return after;
  });

  app.delete("/contacts/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const before = await prisma.contact.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Contact not found" });
    }

    const after = await prisma.contact.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });

    await writeAuditLog({
      action: "CONTACT_DELETED",
      objectType: "CONTACT",
      objectId: id,
      before,
      after,
      companyId: before.companyId,
    });

    return reply.code(204).send();
  });
}

function zParams(params: unknown) {
  const parsed = idSchema.parse((params as { id?: unknown }).id);
  return { id: parsed };
}
