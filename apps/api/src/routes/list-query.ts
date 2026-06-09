import { z } from "zod";
import { entityStatuses } from "@maios/shared";

const listQuerySchema = z.object({
  q: z
    .preprocess((value) => {
      if (typeof value !== "string") return undefined;
      const trimmed = value.trim();
      return trimmed || undefined;
    }, z.string().optional())
    .optional(),
  status: z
    .preprocess((value) => {
      if (typeof value !== "string") return undefined;
      const trimmed = value.trim();
      return trimmed || undefined;
    }, z.enum(entityStatuses).optional())
    .optional(),
  projectId: z
    .preprocess((value) => {
      if (typeof value !== "string") return undefined;
      const trimmed = value.trim();
      return trimmed || undefined;
    }, z.string().optional())
    .optional(),
  limit: z
    .preprocess((value) => {
      if (typeof value !== "string") return undefined;
      const trimmed = value.trim();
      return trimmed || undefined;
    }, z.coerce.number().int().min(1).max(100).optional())
    .optional(),
});

export type ParsedListQuery = {
  q?: string;
  status?: (typeof entityStatuses)[number];
  projectId?: string;
  limit: number;
};

export function parseListQuery(query: unknown): ParsedListQuery {
  const parsed = listQuerySchema.parse(query);
  return {
    q: parsed.q,
    status: parsed.status,
    projectId: parsed.projectId,
    limit: parsed.limit ?? 50,
  };
}
