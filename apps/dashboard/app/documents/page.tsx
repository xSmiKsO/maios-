import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { StatusBadge } from "../../components/status-badge";
import { apiBaseUrl, fetchJson } from "../../lib/api";
import { formatDateTime } from "../../lib/format";
import { documentTypes, entityStatuses, lifecycleStages } from "@maios/shared";

type DocumentRecord = {
  id: string;
  title: string;
  type: string;
  status: string;
  lifecycleStage: string;
  createdAt: string;
  project?: { id: string; title: string } | null;
  company?: { id: string; name: string } | null;
};

type ProjectOption = { id: string; title: string };
type CompanyOption = { id: string; name: string };

export default async function DocumentsPage() {
  const [documentsResult, projectsResult, companiesResult] = await Promise.all([
    loadDocuments(),
    loadProjects(),
    loadCompanies(),
  ]);

  return (
    <main className="stack">
      <ResourceForm
        title="Create Document"
        endpoint={`${apiBaseUrl}/documents`}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          {
            name: "type",
            label: "Type",
            type: "select",
            options: documentTypes.map((value) => ({ value, label: value })),
          },
          { name: "url", label: "URL", type: "url" },
          { name: "storageKey", label: "Storage key", type: "text" },
          { name: "mimeType", label: "MIME type", type: "text" },
          { name: "checksum", label: "Checksum", type: "text" },
          { name: "source", label: "Source", type: "text" },
          {
            name: "status",
            label: "Status",
            type: "select",
            options: entityStatuses.map((value) => ({ value, label: value })),
          },
          {
            name: "lifecycleStage",
            label: "Lifecycle stage",
            type: "select",
            options: lifecycleStages.map((value) => ({ value, label: value })),
          },
          { name: "confidenceScore", label: "Confidence", type: "number" },
          {
            name: "projectId",
            label: "Project",
            type: "select",
            options: projectsResult.items.map((project) => ({ value: project.id, label: project.title })),
          },
          {
            name: "companyId",
            label: "Company",
            type: "select",
            options: companiesResult.items.map((company) => ({ value: company.id, label: company.name })),
          },
          { name: "metadata", label: "Metadata JSON", type: "json" },
        ]}
      />

      <section className="card">
        <div className="section-head">
          <h2>Documents</h2>
          <Link href="/">Back home</Link>
        </div>
        {documentsResult.error ? <p className="error">{documentsResult.error}</p> : null}
        {!documentsResult.error && documentsResult.items.length === 0 ? <p className="muted">No documents yet.</p> : null}
        <div className="list">
          {documentsResult.items.map((document) => (
            <Link key={document.id} href={`/documents/${document.id}`} className="item item-link">
              <strong>{document.title}</strong>
              <p className="muted">
                {document.type} · <StatusBadge status={document.status} /> · {document.lifecycleStage} · {formatDateTime(document.createdAt)}
              </p>
              <p className="muted">
                {document.project?.title ?? "-"} · {document.company?.name ?? "-"}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadDocuments() {
  try {
    return { items: await fetchJson<DocumentRecord[]>("/documents"), error: null as string | null };
  } catch {
    return { items: [] as DocumentRecord[], error: "Failed to load documents." };
  }
}

async function loadProjects() {
  try {
    return { items: await fetchJson<ProjectOption[]>("/projects"), error: null as string | null };
  } catch {
    return { items: [] as ProjectOption[], error: "Failed to load projects." };
  }
}

async function loadCompanies() {
  try {
    return { items: await fetchJson<CompanyOption[]>("/companies"), error: null as string | null };
  } catch {
    return { items: [] as CompanyOption[], error: "Failed to load companies." };
  }
}
