import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { fetchJson } from "../../lib/api";
import { apiBaseUrl } from "../../lib/api";

type Company = {
  id: string;
  name: string;
  status: string;
  lifecycleStage: string;
  createdAt: string;
  country?: string | null;
  sector?: string | null;
  nextAction?: string | null;
};

export default async function CompaniesPage() {
  const result = await loadCompanies();

  return (
    <main className="stack">
      <ResourceForm
        title="Create Company"
        endpoint={`${apiBaseUrl}/companies`}
        fields={[
          { name: "name", label: "Name", type: "text", required: true },
          { name: "website", label: "Website", type: "url" },
          { name: "country", label: "Country", type: "text" },
          { name: "city", label: "City", type: "text" },
          { name: "sector", label: "Sector", type: "text" },
          { name: "description", label: "Description", type: "textarea" },
          { name: "source", label: "Source", type: "text" },
          { name: "status", label: "Status", type: "text" },
          { name: "lifecycleStage", label: "Lifecycle", type: "text" },
          { name: "confidenceScore", label: "Confidence", type: "number" },
          { name: "relevanceScore", label: "Relevance", type: "number" },
          { name: "nextAction", label: "Next action", type: "text" },
        ]}
      />

      <section className="card">
        <div className="section-head">
          <h2>Companies</h2>
          <Link href="/">Back home</Link>
        </div>
        {result.error ? <p className="error">{result.error}</p> : null}
        {!result.error && result.items.length === 0 ? <p className="muted">No companies yet.</p> : null}
        <div className="list">
          {result.items.map((company) => (
            <Link key={company.id} href={`/companies/${company.id}`} className="item item-link">
              <strong>{company.name}</strong>
              <p className="muted">
                {company.status} · {company.lifecycleStage} · {formatDate(company.createdAt)}
              </p>
              <p className="muted">
                {company.country ?? "-"} {company.sector ? `· ${company.sector}` : ""}
              </p>
              {company.nextAction ? <p>{company.nextAction}</p> : null}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadCompanies() {
  try {
    return { items: await fetchJson<Company[]>("/companies"), error: null as string | null };
  } catch {
    return { items: [] as Company[], error: "Failed to load companies." };
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
