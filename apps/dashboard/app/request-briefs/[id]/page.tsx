import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "../../../components/delete-button";
import { ResourceForm } from "../../../components/resource-form";
import { StatusBadge } from "../../../components/status-badge";
import { apiBaseUrl, fetchJson } from "../../../lib/api";
import { formatDateTime } from "../../../lib/format";
import { entityStatuses } from "@maios/shared";

type RequestBrief = {
  id: string;
  title: string;
  requestType?: string | null;
  clientType?: string | null;
  industry?: string | null;
  geography?: string | null;
  objective?: string | null;
  targetAudience?: string | null;
  initialIdea?: string | null;
  clarifiedNeed?: string | null;
  expectedDeliverables?: Record<string, unknown> | null;
  constraints?: Record<string, unknown> | null;
  assumptions?: Record<string, unknown> | null;
  budgetRange?: string | null;
  timeline?: string | null;
  source?: string | null;
  status: string;
  confidenceScore: number;
  createdAt: string;
  updatedAt: string;
  projectId?: string | null;
  project?: { id: string; title: string } | null;
};

type ProjectOption = { id: string; title: string };

type LoadResult = {
  item: RequestBrief | null;
  error: string | null;
};

export default async function RequestBriefDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [briefResult, projectsResult] = await Promise.all([loadRequestBrief(id), loadProjects()]);

  if (briefResult.error === "not-found") {
    notFound();
  }

  if (briefResult.error) {
    return <main className="card error">{briefResult.error}</main>;
  }

  const brief = briefResult.item;
  if (!brief) {
    return <main className="card error">Failed to load request brief.</main>;
  }

  const projectOptions = withCurrentProject(projectsResult.items, brief.project);

  return (
    <main className="stack">
      <ResourceForm
        title="Edit Request Brief"
        endpoint={`${apiBaseUrl}/request-briefs/${brief.id}`}
        method="PATCH"
        submitLabel="Update request brief"
        onSuccess="reload"
        defaults={{
          title: brief.title,
          requestType: brief.requestType ?? "",
          clientType: brief.clientType ?? "",
          industry: brief.industry ?? "",
          geography: brief.geography ?? "",
          objective: brief.objective ?? "",
          targetAudience: brief.targetAudience ?? "",
          initialIdea: brief.initialIdea ?? "",
          clarifiedNeed: brief.clarifiedNeed ?? "",
          expectedDeliverables: JSON.stringify(brief.expectedDeliverables ?? {}, null, 2),
          constraints: JSON.stringify(brief.constraints ?? {}, null, 2),
          assumptions: JSON.stringify(brief.assumptions ?? {}, null, 2),
          budgetRange: brief.budgetRange ?? "",
          timeline: brief.timeline ?? "",
          source: brief.source ?? "",
          status: brief.status,
          confidenceScore: brief.confidenceScore.toString(),
          projectId: brief.projectId ?? "",
        }}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          { name: "requestType", label: "Request type", type: "text" },
          { name: "clientType", label: "Client type", type: "text" },
          { name: "industry", label: "Industry", type: "text" },
          { name: "geography", label: "Geography", type: "text" },
          { name: "objective", label: "Objective", type: "textarea" },
          { name: "targetAudience", label: "Target audience", type: "textarea" },
          { name: "initialIdea", label: "Initial idea", type: "textarea" },
          { name: "clarifiedNeed", label: "Clarified need", type: "textarea" },
          { name: "expectedDeliverables", label: "Expected deliverables JSON", type: "json" },
          { name: "constraints", label: "Constraints JSON", type: "json" },
          { name: "assumptions", label: "Assumptions JSON", type: "json" },
          { name: "budgetRange", label: "Budget range", type: "text" },
          { name: "timeline", label: "Timeline", type: "text" },
          { name: "source", label: "Source", type: "text" },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: entityStatuses.map((value) => ({ value, label: value })),
          },
          { name: "confidenceScore", label: "Confidence", type: "number" },
          {
            name: "projectId",
            label: "Project",
            type: "select",
            options: projectOptions.map((project) => ({ value: project.id, label: project.title })),
          },
        ]}
      />

      <DeleteButton
        endpoint={`${apiBaseUrl}/request-briefs/${brief.id}`}
        redirectTo="/request-briefs"
        label="Archive request brief"
        confirmMessage="Archive this request brief?"
      />

      <section className="card">
        <div className="section-head">
          <h2>{brief.title}</h2>
          <div className="inline-actions">
            <Link href={`/request-briefs/${brief.id}/export.md`}>Export Markdown</Link>
            <Link href="/request-briefs">Back to list</Link>
          </div>
        </div>
        <p className="muted">
          <StatusBadge status={brief.status} /> · {brief.confidenceScore} · {formatDateTime(brief.createdAt)}
        </p>
        <dl className="stack">
          <div>
            <dt>Project</dt>
            <dd>
              {brief.project ? <Link href={`/projects/${brief.project.id}`}>{brief.project.title}</Link> : "-"}
            </dd>
          </div>
          <div><dt>Request type</dt><dd>{brief.requestType ?? "-"}</dd></div>
          <div><dt>Client type</dt><dd>{brief.clientType ?? "-"}</dd></div>
          <div><dt>Industry</dt><dd>{brief.industry ?? "-"}</dd></div>
          <div><dt>Geography</dt><dd>{brief.geography ?? "-"}</dd></div>
          <div><dt>Objective</dt><dd>{brief.objective ?? "-"}</dd></div>
          <div><dt>Target audience</dt><dd>{brief.targetAudience ?? "-"}</dd></div>
          <div><dt>Initial idea</dt><dd>{brief.initialIdea ?? "-"}</dd></div>
          <div><dt>Clarified need</dt><dd>{brief.clarifiedNeed ?? "-"}</dd></div>
          <div><dt>Expected deliverables</dt><dd><pre>{formatJson(brief.expectedDeliverables)}</pre></dd></div>
          <div><dt>Constraints</dt><dd><pre>{formatJson(brief.constraints)}</pre></dd></div>
          <div><dt>Assumptions</dt><dd><pre>{formatJson(brief.assumptions)}</pre></dd></div>
          <div><dt>Budget range</dt><dd>{brief.budgetRange ?? "-"}</dd></div>
          <div><dt>Timeline</dt><dd>{brief.timeline ?? "-"}</dd></div>
          <div><dt>Source</dt><dd>{brief.source ?? "-"}</dd></div>
          <div><dt>Updated at</dt><dd>{formatDateTime(brief.updatedAt)}</dd></div>
        </dl>
      </section>
    </main>
  );
}

async function loadRequestBrief(id: string) {
  try {
    return { item: await fetchJson<RequestBrief>(`/request-briefs/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load request brief.";
    return { item: null, error: message } satisfies LoadResult;
  }
}

async function loadProjects() {
  try {
    return { items: await fetchJson<ProjectOption[]>("/projects"), error: null as string | null };
  } catch {
    return { items: [] as ProjectOption[], error: "Failed to load projects." };
  }
}

function withCurrentProject(items: ProjectOption[], project?: { id: string; title: string } | null) {
  if (!project) return items;
  if (items.some((item) => item.id === project.id)) return items;
  return [project, ...items];
}

function formatJson(value: unknown) {
  return value ? JSON.stringify(value, null, 2) : "-";
}
