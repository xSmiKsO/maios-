export const lifecycleStages = [
  "DISCOVERED",
  "QUALIFIED",
  "VALIDATED",
  "CONTACT_READY",
  "IN_DISCUSSION",
  "PROPOSAL_SENT",
  "NEGOTIATION",
  "WON",
  "LOST",
  "ARCHIVED",
] as const;

export type LifecycleStage = (typeof lifecycleStages)[number];

export const lifecycleLabels: Record<LifecycleStage, string> = {
  DISCOVERED: "Discovered",
  QUALIFIED: "Qualified",
  VALIDATED: "Validated",
  CONTACT_READY: "Contact Ready",
  IN_DISCUSSION: "In Discussion",
  PROPOSAL_SENT: "Proposal Sent",
  NEGOTIATION: "Negotiation",
  WON: "Won",
  LOST: "Lost",
  ARCHIVED: "Archived",
};
