import type { FastifyInstance } from "fastify";
import { prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createCompanySchema, idSchema, updateCompanySchema } from "@maios/shared";

export async function registerCompanyRoutes(app: FastifyInstance) {
  app.get("/companies", async (request) => {
    const query = request.query as { q?: string; country?: string; sector?: string; limit?: string };
    const take = Math.min(Number(query.limit ?? 50), 100);

    return prisma.company.findMany({
      take,
      orderBy: { createdAt: "desc" },
      where: {
        ...(query.q
          ? {
              OR: [
                { name: { contains: query.q, mode: "insensitive" } },
                { description: { contains: query.q, mode: "insensitive" } },
              ],
            }
          : {}),
        ...(query.country ? { country: { equals: query.country, mode: "insensitive" } } : {}),
        ...(query.sector ? { sector: { contains: query.sector, mode: "insensitive" } } : {}),
      },
      include: {
        contacts: true,
        _count: { select: { projects: true, tasks: true, documents: true } },
      },
    });
  });

  app.get("/companies/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        contacts: true,
        projects: { include: { project: true } },
        tasks: true,
        documents: true,
      },
    });

    if (!company) {
      return reply.code(404).send({ error: "Company not found" });
    }

    return company;
  });

  app.post("/companies", async (request, reply) => {
    const input = createCompanySchema.parse(request.body);
    const company = await prisma.company.create({ data: input });

    await writeAuditLog({
      action: "COMPANY_CREATED",
      objectType: "COMPANY",
      objectId: company.id,
      after: company,
      companyId: company.id,
    });

    return reply.code(201).send(company);
  });

  app.patch("/companies/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const input = updateCompanySchema.parse(request.body);

    const before = await prisma.company.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Company not found" });
    }

    const after = await prisma.company.update({ where: { id }, data: input });

    await writeAuditLog({
      action: "COMPANY_UPDATED",
      objectType: "COMPANY",
      objectId: id,
      before,
      after,
      companyId: id,
    });

    return after;
  });

  app.delete("/companies/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const before = await prisma.company.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Company not found" });
    }

    const after = await prisma.company.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });

    await writeAuditLog({
      action: "COMPANY_DELETED",
      objectType: "COMPANY",
      objectId: id,
      before,
      after,
      companyId: id,
    });

    return reply.code(204).send();
  });
}

function zParams(params: unknown) {
  const parsed = idSchema.parse((params as { id?: unknown }).id);
  return { id: parsed };
}
