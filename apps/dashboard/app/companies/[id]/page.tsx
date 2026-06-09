import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "../../../components/delete-button";
import { ResourceForm } from "../../../components/resource-form";
import { fetchJson } from "../../../lib/api";
import { apiBaseUrl } from "../../../lib/api";

type Company = {
  id: string;
  name: string;
  website?: string | null;
  country?: string | null;
  city?: string | null;
  sector?: string | null;
  description?: string | null;
  source?: string | null;
  status: string;
  lifecycleStage: string;
  confidenceScore?: number;
  relevanceScore?: number;
  nextAction?: string | null;
  createdAt: string;
};

type LoadResult = {
  item: Company | null;
  error: string | null;
};

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await loadCompany(id);

  if (result.error === "not-found") notFound();
  if (result.error) return <main className="card error">{result.error}</main>;

  const company = result.item;
  if (!company) {
    return <main className="card error">Failed to load company.</main>;
  }

  return (
    <main className="stack">
      <ResourceForm
        title="Edit Company"
        endpoint={`${apiBaseUrl}/companies/${company.id}`}
        method="PATCH"
        submitLabel="Update company"
        onSuccess="reload"
        defaults={{
          name: company.name,
          website: company.website ?? "",
          country: company.country ?? "",
          city: company.city ?? "",
          sector: company.sector ?? "",
          description: company.description ?? "",
          source: company.source ?? "",
          status: company.status,
          lifecycleStage: company.lifecycleStage,
          confidenceScore: company.confidenceScore?.toString() ?? "",
          relevanceScore: company.relevanceScore?.toString() ?? "",
          nextAction: company.nextAction ?? "",
        }}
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
      <DeleteButton
        endpoint={`${apiBaseUrl}/companies/${company.id}`}
        redirectTo="/companies"
        label="Archive company"
        confirmMessage="Archive this company?"
      />
      <section className="card">
        <div className="section-head">
          <h2>{company.name}</h2>
          <Link href="/companies">Back to list</Link>
        </div>
        <p className="muted">
          {company.status} · {company.lifecycleStage} · {formatDate(company.createdAt)}
        </p>
        <dl className="stack">
          <div><dt>Website</dt><dd>{company.website ?? "-"}</dd></div>
          <div><dt>Country</dt><dd>{company.country ?? "-"}</dd></div>
          <div><dt>City</dt><dd>{company.city ?? "-"}</dd></div>
          <div><dt>Sector</dt><dd>{company.sector ?? "-"}</dd></div>
          <div><dt>Description</dt><dd>{company.description ?? "-"}</dd></div>
          <div><dt>Confidence</dt><dd>{company.confidenceScore ?? "-"}</dd></div>
          <div><dt>Relevance</dt><dd>{company.relevanceScore ?? "-"}</dd></div>
          <div><dt>Next action</dt><dd>{company.nextAction ?? "-"}</dd></div>
        </dl>
      </section>
    </main>
  );
}

async function loadCompany(id: string) {
  try {
    return { item: await fetchJson<Company>(`/companies/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load company.";
    return { item: null, error: message } satisfies LoadResult;
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
