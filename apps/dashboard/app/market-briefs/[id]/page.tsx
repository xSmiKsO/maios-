import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "../../../components/delete-button";
import { ResourceForm } from "../../../components/resource-form";
import { StatusBadge } from "../../../components/status-badge";
import { apiBaseUrl, fetchJson } from "../../../lib/api";
import { formatDateTime } from "../../../lib/format";
import { entityStatuses } from "@maios/shared";

type MarketBrief = {
  id: string;
  title: string;
  market: string;
  pestel: Record<string, unknown>;
  keyTrends?: Array<Record<string, unknown>> | null;
  opportunityScore: number;
  recommendation?: string | null;
  sources?: Array<Record<string, unknown>> | null;
  confidenceScore: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  projectId?: string | null;
  project?: { id: string; title: string } | null;
};

type ProjectOption = { id: string; title: string };

type LoadResult = {
  item: MarketBrief | null;
  error: string | null;
};

export default async function MarketBriefDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [briefResult, projectsResult] = await Promise.all([loadMarketBrief(id), loadProjects()]);

  if (briefResult.error === "not-found") {
    notFound();
  }

  if (briefResult.error) {
    return <main className="card error">{briefResult.error}</main>;
  }

  const brief = briefResult.item;
  if (!brief) {
    return <main className="card error">Failed to load market brief.</main>;
  }

  const projectOptions = withCurrentProject(projectsResult.items, brief.project);

  return (
    <main className="stack">
      <ResourceForm
        title="Edit Market Brief"
        endpoint={`${apiBaseUrl}/market-briefs/${brief.id}`}
        method="PATCH"
        submitLabel="Update market brief"
        onSuccess="reload"
        defaults={{
          title: brief.title,
          market: brief.market,
          pestel: JSON.stringify(brief.pestel ?? {}, null, 2),
          keyTrends: JSON.stringify(brief.keyTrends ?? [], null, 2),
          opportunityScore: brief.opportunityScore.toString(),
          recommendation: brief.recommendation ?? "",
          sources: JSON.stringify(brief.sources ?? [], null, 2),
          status: brief.status,
          confidenceScore: brief.confidenceScore.toString(),
          projectId: brief.projectId ?? "",
        }}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          { name: "market", label: "Market", type: "text", required: true },
          { name: "pestel", label: "PESTEL JSON", type: "json", required: true },
          { name: "keyTrends", label: "Key trends JSON", type: "json" },
          { name: "opportunityScore", label: "Opportunity score", type: "number" },
          { name: "recommendation", label: "Recommendation", type: "textarea" },
          { name: "sources", label: "Sources JSON", type: "json" },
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
        endpoint={`${apiBaseUrl}/market-briefs/${brief.id}`}
        redirectTo="/market-briefs"
        label="Archive market brief"
        confirmMessage="Archive this market brief?"
      />

      <section className="card">
        <div className="section-head">
          <h2>{brief.title}</h2>
          <div className="inline-actions">
            <Link href={`/market-briefs/${brief.id}/export.md`}>Export Markdown</Link>
            <Link href="/market-briefs">Back to list</Link>
          </div>
        </div>
        <p className="muted">
          {brief.market} · <StatusBadge status={brief.status} /> · {brief.confidenceScore} · {formatDateTime(brief.createdAt)}
        </p>
        <dl className="stack">
          <div>
            <dt>Project</dt>
            <dd>{brief.project ? <Link href={`/projects/${brief.project.id}`}>{brief.project.title}</Link> : "-"}</dd>
          </div>
          <div><dt>Opportunity score</dt><dd>{brief.opportunityScore}</dd></div>
          <div><dt>Recommendation</dt><dd>{brief.recommendation ?? "-"}</dd></div>
          <div><dt>PESTEL</dt><dd><pre>{formatJson(brief.pestel)}</pre></dd></div>
          <div><dt>Key trends</dt><dd><pre>{formatJson(brief.keyTrends)}</pre></dd></div>
          <div><dt>Sources</dt><dd><pre>{formatJson(brief.sources)}</pre></dd></div>
          <div><dt>Updated at</dt><dd>{formatDateTime(brief.updatedAt)}</dd></div>
        </dl>
      </section>
    </main>
  );
}

async function loadMarketBrief(id: string) {
  try {
    return { item: await fetchJson<MarketBrief>(`/market-briefs/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load market brief.";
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
