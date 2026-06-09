import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "../../../components/delete-button";
import { ResourceForm } from "../../../components/resource-form";
import { StatusBadge } from "../../../components/status-badge";
import { apiBaseUrl, fetchJson } from "../../../lib/api";
import { formatDateTime } from "../../../lib/format";
import { entityStatuses } from "@maios/shared";

type ConceptNote = {
  id: string;
  title: string;
  concept: string;
  personas?: Array<Record<string, unknown>> | null;
  storytelling?: string | null;
  sponsorFit?: Array<Record<string, unknown>> | null;
  mediaFit?: Array<Record<string, unknown>> | null;
  hypotheses?: Array<Record<string, unknown>> | null;
  confidenceScore: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  projectId?: string | null;
  project?: { id: string; title: string } | null;
};

type ProjectOption = { id: string; title: string };

type LoadResult = {
  item: ConceptNote | null;
  error: string | null;
};

export default async function ConceptNoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [noteResult, projectsResult] = await Promise.all([loadConceptNote(id), loadProjects()]);

  if (noteResult.error === "not-found") {
    notFound();
  }

  if (noteResult.error) {
    return <main className="card error">{noteResult.error}</main>;
  }

  const note = noteResult.item;
  if (!note) {
    return <main className="card error">Failed to load concept note.</main>;
  }

  const projectOptions = withCurrentProject(projectsResult.items, note.project);

  return (
    <main className="stack">
      <ResourceForm
        title="Edit Concept Note"
        endpoint={`${apiBaseUrl}/concept-notes/${note.id}`}
        method="PATCH"
        submitLabel="Update concept note"
        onSuccess="reload"
        defaults={{
          title: note.title,
          concept: note.concept,
          personas: JSON.stringify(note.personas ?? [], null, 2),
          storytelling: note.storytelling ?? "",
          sponsorFit: JSON.stringify(note.sponsorFit ?? [], null, 2),
          mediaFit: JSON.stringify(note.mediaFit ?? [], null, 2),
          hypotheses: JSON.stringify(note.hypotheses ?? [], null, 2),
          confidenceScore: note.confidenceScore.toString(),
          status: note.status,
          projectId: note.projectId ?? "",
        }}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          { name: "concept", label: "Concept", type: "textarea", required: true },
          { name: "personas", label: "Personas JSON", type: "json" },
          { name: "storytelling", label: "Storytelling", type: "textarea" },
          { name: "sponsorFit", label: "Sponsor fit JSON", type: "json" },
          { name: "mediaFit", label: "Media fit JSON", type: "json" },
          { name: "hypotheses", label: "Hypotheses JSON", type: "json" },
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
            options: projectOptions.map((project) => ({ value: project.id, label: project.title })),
          },
        ]}
      />

      <DeleteButton
        endpoint={`${apiBaseUrl}/concept-notes/${note.id}`}
        redirectTo="/concept-notes"
        label="Archive concept note"
        confirmMessage="Archive this concept note?"
      />

      <section className="card">
        <div className="section-head">
          <h2>{note.title}</h2>
          <div className="inline-actions">
            <Link href={`/concept-notes/${note.id}/export.md`}>Export Markdown</Link>
            <Link href="/concept-notes">Back to list</Link>
          </div>
        </div>
        <p className="muted">
          <StatusBadge status={note.status} /> · {note.confidenceScore} · {formatDateTime(note.createdAt)}
        </p>
        <dl className="stack">
          <div>
            <dt>Project</dt>
            <dd>{note.project ? <Link href={`/projects/${note.project.id}`}>{note.project.title}</Link> : "-"}</dd>
          </div>
          <div><dt>Concept</dt><dd>{note.concept}</dd></div>
          <div><dt>Personas</dt><dd><pre>{formatJson(note.personas)}</pre></dd></div>
          <div><dt>Storytelling</dt><dd>{note.storytelling ?? "-"}</dd></div>
          <div><dt>Sponsor fit</dt><dd><pre>{formatJson(note.sponsorFit)}</pre></dd></div>
          <div><dt>Media fit</dt><dd><pre>{formatJson(note.mediaFit)}</pre></dd></div>
          <div><dt>Hypotheses</dt><dd><pre>{formatJson(note.hypotheses)}</pre></dd></div>
          <div><dt>Updated at</dt><dd>{formatDateTime(note.updatedAt)}</dd></div>
        </dl>
      </section>
    </main>
  );
}

async function loadConceptNote(id: string) {
  try {
    return { item: await fetchJson<ConceptNote>(`/concept-notes/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load concept note.";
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

function withCurrentProject(items: ProjectOption[], project?: { id: string; title: string } | null) {
  if (!project) return items;
  if (items.some((item) => item.id === project.id)) return items;
  return [project, ...items];
}

function formatJson(value: unknown) {
  return value ? JSON.stringify(value, null, 2) : "-";
}
