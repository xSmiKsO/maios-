import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { apiBaseUrl, fetchJson } from "../../lib/api";
import { entityStatuses } from "@maios/shared";

type ConceptNote = {
  id: string;
  title: string;
  concept: string;
  status: string;
  confidenceScore: number;
  createdAt: string;
  project?: { id: string; title: string } | null;
};

type ProjectOption = { id: string; title: string };

export default async function ConceptNotesPage() {
  const [notesResult, projectsResult] = await Promise.all([loadConceptNotes(), loadProjects()]);

  return (
    <main className="stack">
      <ResourceForm
        title="Create Concept Note"
        endpoint={`${apiBaseUrl}/concept-notes`}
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
            options: projectsResult.items.map((project) => ({ value: project.id, label: project.title })),
          },
        ]}
        defaults={{
          personas: "[]",
          sponsorFit: "[]",
          mediaFit: "[]",
          hypotheses: "[]",
        }}
      />

      <section className="card">
        <div className="section-head">
          <h2>NOVA Concept Notes</h2>
          <Link href="/">Back home</Link>
        </div>
        {notesResult.error ? <p className="error">{notesResult.error}</p> : null}
        {!notesResult.error && notesResult.items.length === 0 ? <p className="muted">No concept notes yet.</p> : null}
        <div className="list">
          {notesResult.items.map((note) => (
            <Link key={note.id} href={`/concept-notes/${note.id}`} className="item item-link">
              <strong>{note.title}</strong>
              <p className="muted">
                {note.status} · {note.confidenceScore} · {formatDate(note.createdAt)}
              </p>
              <p className="muted">{note.project?.title ?? "-"}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadConceptNotes() {
  try {
    return { items: await fetchJson<ConceptNote[]>("/concept-notes"), error: null as string | null };
  } catch {
    return { items: [] as ConceptNote[], error: "Failed to load concept notes." };
  }
}

async function loadProjects() {
  try {
    return { items: await fetchJson<ProjectOption[]>("/projects"), error: null as string | null };
  } catch {
    return { items: [] as ProjectOption[], error: "Failed to load projects." };
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
