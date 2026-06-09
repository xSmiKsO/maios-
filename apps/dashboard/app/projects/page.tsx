import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { fetchJson } from "../../lib/api";
import { apiBaseUrl } from "../../lib/api";

type Project = {
  id: string;
  title: string;
  status: string;
  lifecycleStage: string;
  createdAt: string;
  nextAction?: string | null;
};

export default async function ProjectsPage() {
  const result = await loadProjects();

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
                {project.status} · {project.lifecycleStage} · {formatDate(project.createdAt)}
              </p>
              {project.nextAction ? <p>{project.nextAction}</p> : null}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadProjects() {
  try {
    return { items: await fetchJson<Project[]>("/projects"), error: null as string | null };
  } catch {
    return { items: [] as Project[], error: "Failed to load projects." };
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
