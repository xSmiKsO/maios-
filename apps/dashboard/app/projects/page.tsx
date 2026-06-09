import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { ListFilters } from "../../components/list-filters";
import { StatusBadge } from "../../components/status-badge";
import { fetchJson } from "../../lib/api";
import { apiBaseUrl } from "../../lib/api";
import { formatDateTime } from "../../lib/format";
import { buildQueryString, readSearchParam, resolveSearchParams, type SearchParams } from "../../lib/search-params";

type Project = {
  id: string;
  title: string;
  status: string;
  lifecycleStage: string;
  createdAt: string;
  nextAction?: string | null;
};

export default async function ProjectsPage({ searchParams }: { searchParams?: SearchParams }) {
  const filters = await resolveSearchParams(searchParams);
  const q = readSearchParam(filters, "q");
  const status = readSearchParam(filters, "status");
  const limit = readSearchParam(filters, "limit");

  const result = await loadProjects({ q, status, limit });

  return (
    <main className="stack">
      <ResourceForm
        title="Create Project"
        endpoint={`${apiBaseUrl}/projects`}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          { name: "kind", label: "Kind", type: "text" },
          { name: "description", label: "Description", type: "textarea" },
          { name: "source", label: "Source", type: "text" },
          { name: "status", label: "Status", type: "text" },
          { name: "lifecycleStage", label: "Lifecycle", type: "text" },
          { name: "confidenceScore", label: "Confidence", type: "number" },
          { name: "nextAction", label: "Next action", type: "text" },
        ]}
      />

      <ListFilters q={q} status={status} />

      <section className="card">
        <div className="section-head">
          <h2>Projects</h2>
          <Link href="/">Back home</Link>
        </div>
        {result.error ? <p className="error">{result.error}</p> : null}
        {!result.error && result.items.length === 0 ? <p className="muted">No projects yet.</p> : null}
        <div className="list">
          {result.items.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`} className="item item-link">
              <strong>{project.title}</strong>
              <p className="muted">
                <StatusBadge status={project.status} /> · {project.lifecycleStage} · {formatDateTime(project.createdAt)}
              </p>
              {project.nextAction ? <p>{project.nextAction}</p> : null}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadProjects(filters: { q?: string; status?: string; limit?: string }) {
  try {
    return { items: await fetchJson<Project[]>(`/projects${buildQueryString(filters)}`), error: null as string | null };
  } catch {
    return { items: [] as Project[], error: "Failed to load projects." };
  }
}
