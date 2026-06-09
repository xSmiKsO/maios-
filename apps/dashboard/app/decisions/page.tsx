import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { fetchJson } from "../../lib/api";
import { apiBaseUrl } from "../../lib/api";

type Project = { id: string; title: string };
type Decision = {
  id: string;
  title: string;
  decision: string;
  createdAt: string;
  project?: Project | null;
};

export default async function DecisionsPage() {
  const [decisions, projects] = await Promise.all([loadDecisions(), loadProjects()]);

  return (
    <main className="stack">
      <ResourceForm
        title="Create Decision"
        endpoint={`${apiBaseUrl}/decisions`}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          { name: "context", label: "Context", type: "textarea" },
          { name: "decision", label: "Decision", type: "textarea", required: true },
          { name: "rationale", label: "Rationale", type: "textarea" },
          { name: "source", label: "Source", type: "text" },
          { name: "projectId", label: "Project", type: "select", options: projectOptions(projects.items) },
        ]}
      />

      <section className="card">
        <div className="section-head">
          <h2>Decisions</h2>
          <Link href="/">Back home</Link>
        </div>
        {decisions.error ? <p className="error">{decisions.error}</p> : null}
        {!decisions.error && decisions.items.length === 0 ? <p className="muted">No decisions yet.</p> : null}
        <div className="list">
          {decisions.items.map((decision) => (
            <Link key={decision.id} href={`/decisions/${decision.id}`} className="item item-link">
              <strong>{decision.title}</strong>
              <p className="muted">{formatDate(decision.createdAt)}</p>
              <p>{decision.decision}</p>
              <p className="muted">{decision.project?.title ?? "No project"}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadDecisions() {
  try {
    return { items: await fetchJson<Decision[]>("/decisions"), error: null as string | null };
  } catch {
    return { items: [] as Decision[], error: "Failed to load decisions." };
  }
}

async function loadProjects() {
  try {
    return { items: await fetchJson<Project[]>("/projects"), error: null as string | null };
  } catch {
    return { items: [] as Project[], error: "Failed to load projects." };
  }
}

function projectOptions(projects: Project[]) {
  return projects.map((project) => ({ value: project.id, label: project.title }));
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
