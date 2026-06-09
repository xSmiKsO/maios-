import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "../../../components/delete-button";
import { ResourceForm } from "../../../components/resource-form";
import { StatusBadge } from "../../../components/status-badge";
import { apiBaseUrl, fetchJson } from "../../../lib/api";
import { formatDateTime } from "../../../lib/format";
import { documentTypes, entityStatuses, lifecycleStages } from "@maios/shared";

type DocumentRecord = {
  id: string;
  title: string;
  type: string;
  url?: string | null;
  storageKey?: string | null;
  mimeType?: string | null;
  checksum?: string | null;
  source?: string | null;
  status: string;
  lifecycleStage: string;
  confidenceScore?: number;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
  projectId?: string | null;
  companyId?: string | null;
  project?: { id: string; title: string } | null;
  company?: { id: string; name: string } | null;
};

type ProjectOption = { id: string; title: string };
type CompanyOption = { id: string; name: string };

type LoadResult = {
  item: DocumentRecord | null;
  error: string | null;
};

export default async function DocumentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [documentResult, projectsResult, companiesResult] = await Promise.all([
    loadDocument(id),
    loadProjects(),
    loadCompanies(),
  ]);

  if (documentResult.error === "not-found") {
    notFound();
  }

  if (documentResult.error) {
    return <main className="card error">{documentResult.error}</main>;
  }

  const document = documentResult.item;
  if (!document) {
    return <main className="card error">Failed to load document.</main>;
  }

  const projectOptions = withCurrentProject(projectsResult.items, document.project);
  const companyOptions = withCurrentCompany(companiesResult.items, document.company);

  return (
    <main className="stack">
      <ResourceForm
        title="Edit Document"
        endpoint={`${apiBaseUrl}/documents/${document.id}`}
        method="PATCH"
        submitLabel="Update document"
        onSuccess="reload"
        defaults={{
          title: document.title,
          type: document.type,
          url: document.url ?? "",
          storageKey: document.storageKey ?? "",
          mimeType: document.mimeType ?? "",
          checksum: document.checksum ?? "",
          source: document.source ?? "",
          status: document.status,
          lifecycleStage: document.lifecycleStage,
          confidenceScore: document.confidenceScore?.toString() ?? "",
          projectId: document.projectId ?? "",
          companyId: document.companyId ?? "",
          metadata: document.metadata ? JSON.stringify(document.metadata, null, 2) : "",
        }}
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
            options: projectOptions.map((project) => ({ value: project.id, label: project.title })),
          },
          {
            name: "companyId",
            label: "Company",
            type: "select",
            options: companyOptions.map((company) => ({ value: company.id, label: company.name })),
          },
          { name: "metadata", label: "Metadata JSON", type: "json" },
        ]}
      />
      <DeleteButton
        endpoint={`${apiBaseUrl}/documents/${document.id}`}
        redirectTo="/documents"
        label="Archive document"
        confirmMessage="Archive this document?"
      />
      <section className="card">
        <div className="section-head">
          <h2>{document.title}</h2>
          <div className="inline-actions">
            <Link href={`/documents/${document.id}/export.md`}>Export Markdown</Link>
            <Link href="/documents">Back to list</Link>
          </div>
        </div>
        <p className="muted">
          {document.type} · <StatusBadge status={document.status} /> · {document.lifecycleStage} · {formatDateTime(document.createdAt)}
        </p>
        <dl className="stack">
          <div><dt>URL</dt><dd>{document.url ?? "-"}</dd></div>
          <div><dt>Storage key</dt><dd>{document.storageKey ?? "-"}</dd></div>
          <div><dt>MIME type</dt><dd>{document.mimeType ?? "-"}</dd></div>
          <div><dt>Checksum</dt><dd>{document.checksum ?? "-"}</dd></div>
          <div><dt>Source</dt><dd>{document.source ?? "-"}</dd></div>
          <div><dt>Confidence</dt><dd>{document.confidenceScore ?? "-"}</dd></div>
          <div><dt>Project</dt><dd>{document.project?.title ?? "-"}</dd></div>
          <div><dt>Company</dt><dd>{document.company?.name ?? "-"}</dd></div>
          <div><dt>Metadata</dt><dd><pre>{formatJson(document.metadata)}</pre></dd></div>
          <div><dt>Updated at</dt><dd>{formatDateTime(document.updatedAt)}</dd></div>
          <div><dt>Archived at</dt><dd>{formatDateTime(document.archivedAt)}</dd></div>
        </dl>
      </section>
    </main>
  );
}

async function loadDocument(id: string) {
  try {
    return { item: await fetchJson<DocumentRecord>(`/documents/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load document.";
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

async function loadCompanies() {
  try {
    return { items: await fetchJson<CompanyOption[]>("/companies"), error: null as string | null };
  } catch {
    return { items: [] as CompanyOption[], error: "Failed to load companies." };
  }
}

function withCurrentProject(items: ProjectOption[], project?: { id: string; title: string } | null) {
  if (!project) return items;
  if (items.some((item) => item.id === project.id)) return items;
  return [project, ...items];
}

function withCurrentCompany(items: CompanyOption[], company?: { id: string; name: string } | null) {
  if (!company) return items;
  if (items.some((item) => item.id === company.id)) return items;
  return [company, ...items];
}

function formatJson(value: unknown) {
  return value ? JSON.stringify(value, null, 2) : "-";
}
