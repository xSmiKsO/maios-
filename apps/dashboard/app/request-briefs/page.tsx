import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { ListFilters } from "../../components/list-filters";
import { StatusBadge } from "../../components/status-badge";
import { apiBaseUrl, fetchJson } from "../../lib/api";
import { formatDateTime } from "../../lib/format";
import { buildQueryString, readSearchParam, resolveSearchParams, type SearchParams } from "../../lib/search-params";
import { entityStatuses } from "@maios/shared";

type RequestBrief = {
  id: string;
  title: string;
  requestType?: string | null;
  clientType?: string | null;
  status: string;
  confidenceScore: number;
  createdAt: string;
  project?: { id: string; title: string } | null;
};

type ProjectOption = { id: string; title: string };

export default async function RequestBriefsPage({ searchParams }: { searchParams?: SearchParams }) {
  const filters = await resolveSearchParams(searchParams);
  const q = readSearchParam(filters, "q");
  const status = readSearchParam(filters, "status");
  const projectId = readSearchParam(filters, "projectId");
  const limit = readSearchParam(filters, "limit");

  const [itemsResult, projectsResult] = await Promise.all([loadRequestBriefs({ q, status, projectId, limit }), loadProjects()]);

  return (
    <main className="stack">
      <ResourceForm
        title="Create Request Brief"
        endpoint={`${apiBaseUrl}/request-briefs`}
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
            options: projectsResult.items.map((project) => ({ value: project.id, label: project.title })),
          },
        ]}
        defaults={{
          expectedDeliverables: "{}",
          constraints: "{}",
          assumptions: "{}",
        }}
      />

      <ListFilters q={q} status={status} projectId={projectId} includeProjectFilter projectOptions={projectsResult.items} />

      <section className="card">
        <div className="section-head">
          <h2>INTAKE Request Briefs</h2>
          <Link href="/">Back home</Link>
        </div>
        {itemsResult.error ? <p className="error">{itemsResult.error}</p> : null}
        {!itemsResult.error && itemsResult.items.length === 0 ? <p className="muted">No request briefs yet.</p> : null}
        <div className="list">
          {itemsResult.items.map((brief) => (
            <Link key={brief.id} href={`/request-briefs/${brief.id}`} className="item item-link">
              <strong>{brief.title}</strong>
              <p className="muted">
                {brief.requestType ?? "-"} · <StatusBadge status={brief.status} /> · {brief.confidenceScore} · {formatDateTime(brief.createdAt)}
              </p>
              <p className="muted">
                {brief.clientType ?? "-"} · {brief.project?.title ?? "-"}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadRequestBriefs(filters: { q?: string; status?: string; projectId?: string; limit?: string }) {
  try {
    return {
      items: await fetchJson<RequestBrief[]>(`/request-briefs${buildQueryString(filters)}`),
      error: null as string | null,
    };
  } catch {
    return { items: [] as RequestBrief[], error: "Failed to load request briefs." };
  }
}

async function loadProjects() {
  try {
    return { items: await fetchJson<ProjectOption[]>("/projects"), error: null as string | null };
  } catch {
    return { items: [] as ProjectOption[], error: "Failed to load projects." };
  }
}
