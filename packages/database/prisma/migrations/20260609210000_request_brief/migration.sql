ALTER TYPE "AuditObjectType" ADD VALUE IF NOT EXISTS 'REQUEST_BRIEF';

CREATE TABLE "RequestBrief" (
    "id" TEXT NOT NULL,
    "projectId" TEXT,
    "title" TEXT NOT NULL,
    "requestType" TEXT,
    "clientType" TEXT,
    "industry" TEXT,
    "geography" TEXT,
    "objective" TEXT,
    "targetAudience" TEXT,
    "initialIdea" TEXT,
    "clarifiedNeed" TEXT,
    "expectedDeliverables" JSONB,
    "constraints" JSONB,
    "assumptions" JSONB,
    "budgetRange" TEXT,
    "timeline" TEXT,
    "source" TEXT,
    "status" "EntityStatus" NOT NULL DEFAULT 'NEEDS_REVIEW',
    "confidenceScore" INTEGER NOT NULL DEFAULT 50,
    "ownerId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RequestBrief_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "RequestBrief"
ADD CONSTRAINT "RequestBrief_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "RequestBrief"
ADD CONSTRAINT "RequestBrief_ownerId_fkey"
FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "RequestBrief_projectId_idx" ON "RequestBrief"("projectId");
CREATE INDEX "RequestBrief_status_idx" ON "RequestBrief"("status");
CREATE INDEX "RequestBrief_ownerId_idx" ON "RequestBrief"("ownerId");
