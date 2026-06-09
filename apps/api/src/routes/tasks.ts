import type { FastifyInstance } from "fastify";
import { prisma } from "@maios/database";
import { writeAuditLog } from "@maios/security";
import { createTaskSchema, idSchema, updateTaskSchema } from "@maios/shared";

export async function registerTaskRoutes(app: FastifyInstance) {
  app.get("/tasks", async (request) => {
    const query = request.query as { state?: "TODO" | "IN_PROGRESS" | "DONE" | "CANCELLED"; limit?: string };
    const take = Math.min(Number(query.limit ?? 50), 100);

    return prisma.task.findMany({
      take,
      orderBy: { createdAt: "desc" },
      where: query.state ? { state: query.state } : undefined,
      include: {
        project: { select: { id: true, title: true } },
        company: true,
        contact: true,
      },
    });
  });

  app.post("/tasks", async (request, reply) => {
    const input = createTaskSchema.parse(request.body);
    const task = await prisma.task.create({ data: input });

    await writeAuditLog({
      action: "TASK_CREATED",
      objectType: "TASK",
      objectId: task.id,
      after: task,
      projectId: task.projectId,
      companyId: task.companyId,
    });

    return reply.code(201).send(task);
  });

  app.get("/tasks/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        project: { select: { id: true, title: true } },
        company: true,
        contact: true,
      },
    });

    if (!task) {
      return reply.code(404).send({ error: "Task not found" });
    }

    return task;
  });

  app.patch("/tasks/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const input = updateTaskSchema.parse(request.body);

    const before = await prisma.task.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Task not found" });
    }

    const after = await prisma.task.update({ where: { id }, data: input });

    await writeAuditLog({
      action: "TASK_UPDATED",
      objectType: "TASK",
      objectId: id,
      before,
      after,
      projectId: after.projectId,
      companyId: after.companyId,
    });

    return after;
  });

  app.delete("/tasks/:id", async (request, reply) => {
    const { id } = zParams(request.params);
    const before = await prisma.task.findUnique({ where: { id } });
    if (!before) {
      return reply.code(404).send({ error: "Task not found" });
    }

    const after = await prisma.task.update({
      where: { id },
      data: { status: "ARCHIVED" },
    });

    await writeAuditLog({
      action: "TASK_DELETED",
      objectType: "TASK",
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
