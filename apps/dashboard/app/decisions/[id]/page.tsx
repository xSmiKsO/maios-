import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "../../../components/delete-button";
import { ResourceForm } from "../../../components/resource-form";
import { fetchJson } from "../../../lib/api";
import { apiBaseUrl } from "../../../lib/api";

type Project = { id: string; title: string };
type Decision = {
  id: string;
  title: string;
  context?: string | null;
  decision: string;
  rationale?: string | null;
  source?: string | null;
  project?: Project | null;
  createdAt: string;
};

type LoadResult = {
  item: Decision | null;
  error: string | null;
};

export default async function DecisionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [result, projects] = await Promise.all([loadDecision(id), loadProjects()]);

  if (result.error === "not-found") notFound();
  if (result.error) return <main className="card error">{result.error}</main>;

  const decision = result.item;
  if (!decision) {
    return <main className="card error">Failed to load decision.</main>;
  }

  return (
    <main className="stack">
      <ResourceForm
        title="Edit Decision"
        endpoint={`${apiBaseUrl}/decisions/${decision.id}`}
        method="PATCH"
        submitLabel="Update decision"
        onSuccess="reload"
        defaults={{
          title: decision.title,
          context: decision.context ?? "",
          decision: decision.decision,
          rationale: decision.rationale ?? "",
          source: decision.source ?? "",
          projectId: decision.project?.title ? decision.project.id : "",
        }}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          { name: "context", label: "Context", type: "textarea" },
          { name: "decision", label: "Decision", type: "textarea", required: true },
          { name: "rationale", label: "Rationale", type: "textarea" },
          { name: "source", label: "Source", type: "text" },
          { name: "projectId", label: "Project", type: "select", options: projectOptions(projects.items) },
        ]}
      />
      <DeleteButton
        endpoint={`${apiBaseUrl}/decisions/${decision.id}`}
        redirectTo="/decisions"
        label="Delete decision"
        confirmMessage="Delete this decision?"
      />
      <section className="card">
        <div className="section-head">
          <h2>{decision.title}</h2>
          <Link href="/decisions">Back to list</Link>
        </div>
        <p className="muted">{formatDate(decision.createdAt)}</p>
        <dl className="stack">
          <div><dt>Project</dt><dd>{decision.project?.title ?? "-"}</dd></div>
          <div><dt>Context</dt><dd>{decision.context ?? "-"}</dd></div>
          <div><dt>Decision</dt><dd>{decision.decision}</dd></div>
          <div><dt>Rationale</dt><dd>{decision.rationale ?? "-"}</dd></div>
          <div><dt>Source</dt><dd>{decision.source ?? "-"}</dd></div>
        </dl>
      </section>
    </main>
  );
}

async function loadDecision(id: string) {
  try {
    return { item: await fetchJson<Decision>(`/decisions/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load decision.";
    return { item: null, error: message } satisfies LoadResult;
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
