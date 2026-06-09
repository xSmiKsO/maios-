import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { ListFilters } from "../../components/list-filters";
import { StatusBadge } from "../../components/status-badge";
import { apiBaseUrl, fetchJson } from "../../lib/api";
import { formatDateTime } from "../../lib/format";
import { buildQueryString, readSearchParam, resolveSearchParams, type SearchParams } from "../../lib/search-params";
import { entityStatuses } from "@maios/shared";

type MarketBrief = {
  id: string;
  title: string;
  market: string;
  status: string;
  confidenceScore: number;
  createdAt: string;
  project?: { id: string; title: string } | null;
};

type ProjectOption = { id: string; title: string };

export default async function MarketBriefsPage({ searchParams }: { searchParams?: SearchParams }) {
  const filters = await resolveSearchParams(searchParams);
  const q = readSearchParam(filters, "q");
  const status = readSearchParam(filters, "status");
  const projectId = readSearchParam(filters, "projectId");
  const limit = readSearchParam(filters, "limit");

  const [briefsResult, projectsResult] = await Promise.all([loadMarketBriefs({ q, status, projectId, limit }), loadProjects()]);

  return (
    <main className="stack">
      <ResourceForm
        title="Create Market Brief"
        endpoint={`${apiBaseUrl}/market-briefs`}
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
            options: projectsResult.items.map((project) => ({ value: project.id, label: project.title })),
          },
        ]}
        defaults={{
          pestel: "{}",
          keyTrends: "[]",
          sources: "[]",
        }}
      />

      <ListFilters q={q} status={status} projectId={projectId} includeProjectFilter projectOptions={projectsResult.items} />

      <section className="card">
        <div className="section-head">
          <h2>PULSE Market Briefs</h2>
          <Link href="/">Back home</Link>
        </div>
        {briefsResult.error ? <p className="error">{briefsResult.error}</p> : null}
        {!briefsResult.error && briefsResult.items.length === 0 ? <p className="muted">No market briefs yet.</p> : null}
        <div className="list">
          {briefsResult.items.map((brief) => (
            <Link key={brief.id} href={`/market-briefs/${brief.id}`} className="item item-link">
              <strong>{brief.title}</strong>
              <p className="muted">
                {brief.market} · <StatusBadge status={brief.status} /> · {brief.confidenceScore} · {formatDateTime(brief.createdAt)}
              </p>
              <p className="muted">{brief.project?.title ?? "-"}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadMarketBriefs(filters: { q?: string; status?: string; projectId?: string; limit?: string }) {
  try {
    return {
      items: await fetchJson<MarketBrief[]>(`/market-briefs${buildQueryString(filters)}`),
      error: null as string | null,
    };
  } catch {
    return { items: [] as MarketBrief[], error: "Failed to load market briefs." };
  }
}

async function loadProjects() {
  try {
    return { items: await fetchJson<ProjectOption[]>("/projects"), error: null as string | null };
  } catch {
    return { items: [] as ProjectOption[], error: "Failed to load projects." };
  }
}
