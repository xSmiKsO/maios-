import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { apiBaseUrl, fetchJson } from "../../lib/api";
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

export default async function MarketBriefsPage() {
  const [briefsResult, projectsResult] = await Promise.all([loadMarketBriefs(), loadProjects()]);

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
                {brief.market} · {brief.status} · {brief.confidenceScore} · {formatDate(brief.createdAt)}
              </p>
              <p className="muted">{brief.project?.title ?? "-"}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadMarketBriefs() {
  try {
    return { items: await fetchJson<MarketBrief[]>("/market-briefs"), error: null as string | null };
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

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
