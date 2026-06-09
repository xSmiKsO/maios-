import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "../../../components/delete-button";
import { ResourceForm } from "../../../components/resource-form";
import { StatusBadge } from "../../../components/status-badge";
import { fetchJson } from "../../../lib/api";
import { apiBaseUrl } from "../../../lib/api";
import { formatDateTime } from "../../../lib/format";

type Project = {
  id: string;
  title: string;
  kind?: string;
  description?: string | null;
  source?: string | null;
  status: string;
  lifecycleStage: string;
  confidenceScore?: number;
  nextAction?: string | null;
  createdAt: string;
  updatedAt?: string;
  requestBriefs?: Array<{ id: string; title: string; status: string; createdAt: string }> | null;
  marketBriefs?: Array<{ id: string; title: string; status: string; createdAt: string }> | null;
  conceptNotes?: Array<{ id: string; title: string; status: string; createdAt: string }> | null;
};

type LoadResult = {
  item: Project | null;
  error: string | null;
};

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await loadProject(id);

  if (result.error === "not-found") {
    notFound();
  }

  if (result.error) {
    return <main className="card error">{result.error}</main>;
  }

  const project = result.item;
  if (!project) {
    return <main className="card error">Failed to load project.</main>;
  }

  return (
    <main className="stack">
      <ResourceForm
        title="Edit Project"
        endpoint={`${apiBaseUrl}/projects/${project.id}`}
        method="PATCH"
        submitLabel="Update project"
        onSuccess="reload"
        defaults={{
          title: project.title,
          description: project.description ?? "",
          source: project.source ?? "",
          status: project.status,
          lifecycleStage: project.lifecycleStage,
          confidenceScore: project.confidenceScore?.toString() ?? "",
          nextAction: project.nextAction ?? "",
        }}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea" },
          { name: "source", label: "Source", type: "text" },
          { name: "status", label: "Status", type: "text" },
          { name: "lifecycleStage", label: "Lifecycle", type: "text" },
          { name: "confidenceScore", label: "Confidence", type: "number" },
          { name: "nextAction", label: "Next action", type: "text" },
        ]}
      />
      <DeleteButton
        endpoint={`${apiBaseUrl}/projects/${project.id}`}
        redirectTo="/projects"
        label="Archive project"
        confirmMessage="Archive this project?"
      />
      <section className="card">
        <div className="section-head">
          <h2>{project.title}</h2>
          <div className="inline-actions">
            <Link href={`/projects/${project.id}/export.md`}>Export Markdown</Link>
            <Link href="/projects">Back to list</Link>
          </div>
        </div>
        <p className="muted">
          <StatusBadge status={project.status} /> · {project.lifecycleStage} · {formatDateTime(project.createdAt)}
        </p>
        <dl className="stack">
          <div><dt>Kind</dt><dd>{project.kind ?? "-"}</dd></div>
          <div><dt>Description</dt><dd>{project.description ?? "-"}</dd></div>
          <div><dt>Source</dt><dd>{project.source ?? "-"}</dd></div>
          <div><dt>Confidence</dt><dd>{project.confidenceScore ?? "-"}</dd></div>
          <div><dt>Next action</dt><dd>{project.nextAction ?? "-"}</dd></div>
        </dl>
      </section>

      <section className="card">
        <h3>Request Briefs</h3>
        {!project.requestBriefs?.length ? <p className="muted">No request briefs linked yet.</p> : null}
        <div className="list">
          {project.requestBriefs?.map((brief) => (
            <Link key={brief.id} href={`/request-briefs/${brief.id}`} className="item item-link">
              <strong>{brief.title}</strong>
              <p className="muted">
                <StatusBadge status={brief.status} /> · {formatDateTime(brief.createdAt)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>Market Briefs</h3>
        {!project.marketBriefs?.length ? <p className="muted">No market briefs linked yet.</p> : null}
        <div className="list">
          {project.marketBriefs?.map((brief) => (
            <Link key={brief.id} href={`/market-briefs/${brief.id}`} className="item item-link">
              <strong>{brief.title}</strong>
              <p className="muted">
                <StatusBadge status={brief.status} /> · {formatDateTime(brief.createdAt)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>Concept Notes</h3>
        {!project.conceptNotes?.length ? <p className="muted">No concept notes linked yet.</p> : null}
        <div className="list">
          {project.conceptNotes?.map((note) => (
            <Link key={note.id} href={`/concept-notes/${note.id}`} className="item item-link">
              <strong>{note.title}</strong>
              <p className="muted">
                <StatusBadge status={note.status} /> · {formatDateTime(note.createdAt)}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadProject(id: string) {
  try {
    return { item: await fetchJson<Project>(`/projects/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load project.";
    return { item: null, error: message } satisfies LoadResult;
  }
}
