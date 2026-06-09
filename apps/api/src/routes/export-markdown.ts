type NamedRecord = {
  id: string;
  title: string;
  status?: string | null;
};

type ProjectSummaryRecord = {
  id: string;
  title: string;
  description?: string | null;
  status: string;
  requestBriefs?: NamedRecord[] | null;
  marketBriefs?: NamedRecord[] | null;
  conceptNotes?: NamedRecord[] | null;
  createdAt: Date;
  updatedAt: Date;
  owner?: { id: string; name?: string | null; email: string } | null;
};

type ExportOwner = {
  id: string;
  name?: string | null;
  email: string;
};

function normalizeText(value: unknown) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value === "string") {
    return value.trim() || null;
  }

  return String(value);
}

function formatDate(value: Date | string) {
  return new Date(value).toISOString();
}

function formatMarkdownValue(value: unknown) {
  const text = normalizeText(value);
  return text ?? "-";
}

function formatMultilineSection(title: string, value: unknown) {
  const text = normalizeText(value);
  return [`## ${title}`, "", text ?? "-", ""].join("\n");
}

function formatJsonSection(title: string, value: unknown) {
  const text = value === null || value === undefined ? null : JSON.stringify(value, null, 2);
  return [`## ${title}`, "", text ?? "-", ""].join("\n");
}

function formatNamedProject(project?: { id: string; title: string } | null) {
  return project ? `[${project.title}](/projects/${project.id})` : "-";
}

function formatOwner(owner?: ExportOwner | null) {
  if (!owner) {
    return "-";
  }

  return owner.name ? `${owner.name} <${owner.email}>` : owner.email;
}

function formatLinkedRecords(title: string, items?: NamedRecord[] | null) {
  const lines = [`### ${title}`, ""]; 

  if (!items?.length) {
    lines.push("-");
    lines.push("");
    return lines.join("\n");
  }

  for (const item of items) {
    const status = item.status ?? "-";
    lines.push(`* [${item.title}](/${titleToPath(title)}/${item.id}) — ${status}`);
  }

  lines.push("");
  return lines.join("\n");
}

function titleToPath(title: string) {
  switch (title) {
    case "Request Briefs":
      return "request-briefs";
    case "Market Briefs":
      return "market-briefs";
    case "Concept Notes":
      return "concept-notes";
    default:
      return "";
  }
}

export function buildRequestBriefMarkdown(requestBrief: {
  title: string;
  status: string;
  confidenceScore: number;
  source?: string | null;
  project?: { id: string; title: string } | null;
  requestType?: string | null;
  clientType?: string | null;
  industry?: string | null;
  geography?: string | null;
  objective?: string | null;
  targetAudience?: string | null;
  initialIdea?: string | null;
  clarifiedNeed?: string | null;
  expectedDeliverables?: unknown;
  constraints?: unknown;
  assumptions?: unknown;
  budgetRange?: string | null;
  timeline?: string | null;
  owner?: ExportOwner | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}) {
  return [
    `# Request Brief: ${requestBrief.title}`,
    "",
    "## Overview",
    "",
    `* Status: ${formatMarkdownValue(requestBrief.status)}`,
    `* Confidence Score: ${requestBrief.confidenceScore}`,
    `* Source: ${formatMarkdownValue(requestBrief.source)}`,
    `* Owner: ${formatOwner(requestBrief.owner)}`,
    "",
    "## Project",
    "",
    `* Project: ${formatNamedProject(requestBrief.project)}`,
    "",
    "## Request Details",
    "",
    `* Request Type: ${formatMarkdownValue(requestBrief.requestType)}`,
    `* Client Type: ${formatMarkdownValue(requestBrief.clientType)}`,
    `* Industry: ${formatMarkdownValue(requestBrief.industry)}`,
    `* Geography: ${formatMarkdownValue(requestBrief.geography)}`,
    `* Objective: ${formatMarkdownValue(requestBrief.objective)}`,
    `* Target Audience: ${formatMarkdownValue(requestBrief.targetAudience)}`,
    "",
    formatMultilineSection("Initial Idea", requestBrief.initialIdea),
    formatMultilineSection("Clarified Need", requestBrief.clarifiedNeed),
    formatJsonSection("Expected Deliverables", requestBrief.expectedDeliverables),
    formatJsonSection("Constraints", requestBrief.constraints),
    formatJsonSection("Assumptions", requestBrief.assumptions),
    "## Timeline and Budget",
    "",
    `* Timeline: ${formatMarkdownValue(requestBrief.timeline)}`,
    `* Budget Range: ${formatMarkdownValue(requestBrief.budgetRange)}`,
    "",
    "## Metadata",
    "",
    `* Created At: ${formatDate(requestBrief.createdAt)}`,
    `* Updated At: ${formatDate(requestBrief.updatedAt)}`,
    "",
  ].join("\n");
}

export function buildMarketBriefMarkdown(brief: {
  title: string;
  market: string;
  status: string;
  confidenceScore: number;
  opportunityScore: number;
  recommendation?: string | null;
  source?: string | null;
  pestel: unknown;
  keyTrends?: unknown;
  sources?: unknown;
  project?: { id: string; title: string } | null;
  owner?: ExportOwner | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}) {
  return [
    `# Market Brief: ${brief.title}`,
    "",
    "## Overview",
    "",
    `* Status: ${formatMarkdownValue(brief.status)}`,
    `* Confidence Score: ${brief.confidenceScore}`,
    `* Owner: ${formatOwner(brief.owner)}`,
    "",
    "## Project",
    "",
    `* Project: ${formatNamedProject(brief.project)}`,
    "",
    "## Market",
    "",
    formatMarkdownValue(brief.market),
    "",
    "## PESTEL",
    "",
    JSON.stringify(brief.pestel, null, 2),
    "",
    "## Key Trends",
    "",
    JSON.stringify(brief.keyTrends ?? [], null, 2),
    "",
    "## Opportunity",
    "",
    `* Opportunity Score: ${brief.opportunityScore}`,
    "",
    "## Recommendation",
    "",
    formatMarkdownValue(brief.recommendation),
    "",
    "## Sources",
    "",
    JSON.stringify(brief.sources ?? [], null, 2),
    "",
    "## Metadata",
    "",
    `* Created At: ${formatDate(brief.createdAt)}`,
    `* Updated At: ${formatDate(brief.updatedAt)}`,
    "",
  ].join("\n");
}

export function buildConceptNoteMarkdown(note: {
  title: string;
  concept: string;
  status: string;
  confidenceScore: number;
  storytelling?: string | null;
  project?: { id: string; title: string } | null;
  owner?: ExportOwner | null;
  personas?: unknown;
  sponsorFit?: unknown;
  mediaFit?: unknown;
  hypotheses?: unknown;
  createdAt: Date | string;
  updatedAt: Date | string;
}) {
  return [
    `# Concept Note: ${note.title}`,
    "",
    "## Overview",
    "",
    `* Status: ${formatMarkdownValue(note.status)}`,
    `* Confidence Score: ${note.confidenceScore}`,
    `* Owner: ${formatOwner(note.owner)}`,
    "",
    "## Project",
    "",
    `* Project: ${formatNamedProject(note.project)}`,
    "",
    "## Concept",
    "",
    formatMarkdownValue(note.concept),
    "",
    "## Personas",
    "",
    JSON.stringify(note.personas ?? [], null, 2),
    "",
    "## Storytelling",
    "",
    formatMarkdownValue(note.storytelling),
    "",
    "## Sponsor Fit",
    "",
    JSON.stringify(note.sponsorFit ?? [], null, 2),
    "",
    "## Media Fit",
    "",
    JSON.stringify(note.mediaFit ?? [], null, 2),
    "",
    "## Hypotheses",
    "",
    JSON.stringify(note.hypotheses ?? [], null, 2),
    "",
    "## Metadata",
    "",
    `* Created At: ${formatDate(note.createdAt)}`,
    `* Updated At: ${formatDate(note.updatedAt)}`,
    "",
  ].join("\n");
}

export function buildProjectMarkdown(project: ProjectSummaryRecord) {
  return [
    `# Project: ${project.title}`,
    "",
    "## Overview",
    "",
    `* Status: ${formatMarkdownValue(project.status)}`,
    `* Description: ${formatMarkdownValue(project.description)}`,
    `* Owner: ${formatOwner(project.owner)}`,
    "",
    "## Linked Records",
    "",
    formatLinkedRecords("Request Briefs", project.requestBriefs),
    formatLinkedRecords("Market Briefs", project.marketBriefs),
    formatLinkedRecords("Concept Notes", project.conceptNotes),
    "## Metadata",
    "",
    `* Created At: ${formatDate(project.createdAt)}`,
    `* Updated At: ${formatDate(project.updatedAt)}`,
    "",
  ].join("\n");
}
