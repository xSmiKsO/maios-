export const entityStatuses = [
  "ACTIVE",
  "WAITING",
  "BLOCKED",
  "NEEDS_REVIEW",
  "DUPLICATE",
  "INVALID",
  "ARCHIVED",
] as const;

export type EntityStatus = (typeof entityStatuses)[number];

export const entityStatusLabels: Record<EntityStatus, string> = {
  ACTIVE: "Active",
  WAITING: "Waiting",
  BLOCKED: "Blocked",
  NEEDS_REVIEW: "Needs Review",
  DUPLICATE: "Duplicate",
  INVALID: "Invalid",
  ARCHIVED: "Archived",
};
