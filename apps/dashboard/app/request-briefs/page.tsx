import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { apiBaseUrl, fetchJson } from "../../lib/api";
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

export default async function RequestBriefsPage() {
  const [itemsResult, projectsResult] = await Promise.all([loadRequestBriefs(), loadProjects()]);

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
                {brief.requestType ?? "-"} · {brief.status} · {brief.confidenceScore} · {formatDate(brief.createdAt)}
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

async function loadRequestBriefs() {
  try {
    return { items: await fetchJson<RequestBrief[]>("/request-briefs"), error: null as string | null };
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

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
