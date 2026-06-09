import { z } from "zod";
import { lifecycleStages } from "./lifecycle.js";
import { entityStatuses } from "./status.js";

export const idSchema = z.string().min(1);

export const confidenceScoreSchema = z.number().int().min(0).max(100).default(50);

export const lifecycleStageSchema = z.enum(lifecycleStages).default("DISCOVERED");
export const entityStatusSchema = z.enum(entityStatuses).default("ACTIVE");
export const documentTypes = [
  "PDF",
  "CSV",
  "IMAGE",
  "CONTRACT",
  "BRIEF",
  "PRESS",
  "IMPORT",
  "AI_OUTPUT",
  "OTHER",
] as const;

export const createProjectSchema = z.object({
  title: z.string().min(2).max(180),
  kind: z
    .enum([
      "EVENT",
      "MARKET_RESEARCH",
      "BUSINESS_DEVELOPMENT",
      "MEDIA_CAMPAIGN",
      "TOURISM_DELEGATION",
      "INTERNAL",
    ])
    .default("EVENT"),
  description: z.string().max(5000).optional(),
  source: z.string().max(300).optional(),
  status: entityStatusSchema,
  lifecycleStage: lifecycleStageSchema,
  confidenceScore: confidenceScoreSchema,
  nextAction: z.string().max(500).optional(),
  startsAt: z.coerce.date().optional(),
  endsAt: z.coerce.date().optional(),
  ownerId: z.string().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const createCompanySchema = z.object({
  name: z.string().min(2).max(220),
  website: z.string().url().optional(),
  country: z.string().max(120).optional(),
  city: z.string().max(120).optional(),
  sector: z.string().max(160).optional(),
  description: z.string().max(5000).optional(),
  source: z.string().max(300).optional(),
  status: entityStatusSchema,
  lifecycleStage: lifecycleStageSchema,
  confidenceScore: confidenceScoreSchema,
  relevanceScore: confidenceScoreSchema,
  nextAction: z.string().max(500).optional(),
  ownerId: z.string().optional(),
});

export const updateCompanySchema = createCompanySchema.partial();

export const createContactSchema = z.object({
  companyId: z.string().optional(),
  firstName: z.string().max(120).optional(),
  lastName: z.string().max(120).optional(),
  fullName: z.string().min(2).max(220),
  email: z.string().email().optional(),
  phone: z.string().max(40).optional(),
  jobTitle: z.string().max(160).optional(),
  linkedinUrl: z.string().url().optional(),
  source: z.string().max(300).optional(),
  status: entityStatusSchema,
  lifecycleStage: lifecycleStageSchema,
  confidenceScore: confidenceScoreSchema,
  nextAction: z.string().max(500).optional(),
  ownerId: z.string().optional(),
});

export const updateContactSchema = createContactSchema.partial();

export const createTaskSchema = z.object({
  title: z.string().min(2).max(220),
  description: z.string().max(5000).optional(),
  state: z.enum(["TODO", "IN_PROGRESS", "DONE", "CANCELLED"]).default("TODO"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  dueDate: z.coerce.date().optional(),
  source: z.string().max(300).optional(),
  projectId: z.string().optional(),
  companyId: z.string().optional(),
  contactId: z.string().optional(),
  ownerId: z.string().optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const createDecisionSchema = z.object({
  title: z.string().min(2).max(220),
  context: z.string().max(5000).optional(),
  decision: z.string().min(2).max(10000),
  rationale: z.string().max(10000).optional(),
  source: z.string().max(300).optional(),
  ownerId: z.string().optional(),
  projectId: z.string().optional(),
});

export const updateDecisionSchema = createDecisionSchema.partial();

export const createDocumentSchema = z.object({
  title: z.string().min(2).max(220),
  type: z.enum(documentTypes).default("OTHER"),
  url: z.string().url().optional(),
  storageKey: z.string().max(300).optional(),
  mimeType: z.string().max(120).optional(),
  checksum: z.string().max(120).optional(),
  source: z.string().max(300).optional(),
  status: entityStatusSchema,
  lifecycleStage: lifecycleStageSchema,
  confidenceScore: confidenceScoreSchema,
  ownerId: z.string().optional(),
  projectId: z.string().optional(),
  companyId: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const updateDocumentSchema = createDocumentSchema.partial();

export const createMarketBriefSchema = z.object({
  projectId: z.string().optional(),
  title: z.string().min(2).max(220),
  market: z.string().min(2).max(220),
  pestel: z.record(z.string(), z.unknown()),
  keyTrends: z.array(z.record(z.string(), z.unknown())).default([]),
  opportunityScore: confidenceScoreSchema,
  recommendation: z.string().max(5000).optional(),
  sources: z.array(z.record(z.string(), z.unknown())).optional(),
  confidenceScore: confidenceScoreSchema,
  status: entityStatusSchema,
  ownerId: z.string().optional(),
});

export const updateMarketBriefSchema = createMarketBriefSchema.partial();

export const createConceptNoteSchema = z.object({
  projectId: z.string().optional(),
  title: z.string().min(2).max(220),
  concept: z.string().min(2).max(10000),
  personas: z.array(z.record(z.string(), z.unknown())).optional(),
  storytelling: z.string().max(5000).optional(),
  sponsorFit: z.array(z.record(z.string(), z.unknown())).optional(),
  mediaFit: z.array(z.record(z.string(), z.unknown())).optional(),
  hypotheses: z.array(z.record(z.string(), z.unknown())).optional(),
  confidenceScore: confidenceScoreSchema,
  status: entityStatusSchema,
  ownerId: z.string().optional(),
});

export const updateConceptNoteSchema = createConceptNoteSchema.partial();

export const createRequestBriefSchema = z.object({
  projectId: z.string().optional(),
  title: z.string().min(2).max(220),
  requestType: z.string().max(120).optional(),
  clientType: z.string().max(120).optional(),
  industry: z.string().max(160).optional(),
  geography: z.string().max(160).optional(),
  objective: z.string().max(5000).optional(),
  targetAudience: z.string().max(5000).optional(),
  initialIdea: z.string().max(10000).optional(),
  clarifiedNeed: z.string().max(10000).optional(),
  expectedDeliverables: z.record(z.string(), z.unknown()).optional(),
  constraints: z.record(z.string(), z.unknown()).optional(),
  assumptions: z.record(z.string(), z.unknown()).optional(),
  budgetRange: z.string().max(160).optional(),
  timeline: z.string().max(160).optional(),
  source: z.string().max(300).optional(),
  status: entityStatusSchema,
  confidenceScore: confidenceScoreSchema,
  ownerId: z.string().optional(),
});

export const updateRequestBriefSchema = createRequestBriefSchema.partial();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateCompanyInput = z.infer<typeof createCompanySchema>;
export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type CreateDecisionInput = z.infer<typeof createDecisionSchema>;
export type UpdateDecisionInput = z.infer<typeof updateDecisionSchema>;
export type CreateDocumentInput = z.infer<typeof createDocumentSchema>;
export type UpdateDocumentInput = z.infer<typeof updateDocumentSchema>;
export type CreateMarketBriefInput = z.infer<typeof createMarketBriefSchema>;
export type UpdateMarketBriefInput = z.infer<typeof updateMarketBriefSchema>;
export type CreateConceptNoteInput = z.infer<typeof createConceptNoteSchema>;
export type UpdateConceptNoteInput = z.infer<typeof updateConceptNoteSchema>;
export type CreateRequestBriefInput = z.infer<typeof createRequestBriefSchema>;
export type UpdateRequestBriefInput = z.infer<typeof updateRequestBriefSchema>;
