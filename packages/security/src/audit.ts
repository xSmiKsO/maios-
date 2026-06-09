import { prisma, type AuditObjectType } from "@maios/database";

type AuditInput = {
  actorId?: string | null;
  action: string;
  objectType: AuditObjectType;
  objectId: string;
  before?: unknown;
  after?: unknown;
  metadata?: unknown;
  projectId?: string | null;
  companyId?: string | null;
};

export async function writeAuditLog(input: AuditInput) {
  return prisma.auditLog.create({
    data: {
      actorId: input.actorId ?? null,
      action: input.action,
      objectType: input.objectType,
      objectId: input.objectId,
      before: input.before === undefined ? undefined : JSON.parse(JSON.stringify(input.before)),
      after: input.after === undefined ? undefined : JSON.parse(JSON.stringify(input.after)),
      metadata: input.metadata === undefined ? undefined : JSON.parse(JSON.stringify(input.metadata)),
      projectId: input.projectId ?? null,
      companyId: input.companyId ?? null,
    },
  });
}
