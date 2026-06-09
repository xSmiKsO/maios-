import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "../../../components/delete-button";
import { ResourceForm } from "../../../components/resource-form";
import { fetchJson } from "../../../lib/api";
import { apiBaseUrl } from "../../../lib/api";

type Project = { id: string; title: string };
type Company = { id: string; name: string };
type Contact = { id: string; fullName: string };
type Task = {
  id: string;
  title: string;
  description?: string | null;
  state: string;
  priority: string;
  source?: string | null;
  dueDate?: string | null;
  project?: Project | null;
  company?: Company | null;
  contact?: Contact | null;
  createdAt: string;
};

type LoadResult = {
  item: Task | null;
  error: string | null;
};

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [result, projects, companies, contacts] = await Promise.all([
    loadTask(id),
    loadProjects(),
    loadCompanies(),
    loadContacts(),
  ]);

  if (result.error === "not-found") notFound();
  if (result.error) return <main className="card error">{result.error}</main>;

  const task = result.item;
  if (!task) {
    return <main className="card error">Failed to load task.</main>;
  }

  return (
    <main className="stack">
      <ResourceForm
        title="Edit Task"
        endpoint={`${apiBaseUrl}/tasks/${task.id}`}
        method="PATCH"
        submitLabel="Update task"
        onSuccess="reload"
        defaults={{
          title: task.title,
          description: task.description ?? "",
          state: task.state,
          priority: task.priority,
          source: task.source ?? "",
          dueDate: task.dueDate ?? "",
          projectId: task.project?.title ? task.project.id : "",
          companyId: task.company?.name ? task.company.id : "",
          contactId: task.contact?.fullName ? task.contact.id : "",
        }}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea" },
          { name: "state", label: "State", type: "text" },
          { name: "priority", label: "Priority", type: "text" },
          { name: "source", label: "Source", type: "text" },
          { name: "dueDate", label: "Due date", type: "text" },
          { name: "projectId", label: "Project", type: "select", options: projectOptions(projects.items) },
          { name: "companyId", label: "Company", type: "select", options: companyOptions(companies.items) },
          { name: "contactId", label: "Contact", type: "select", options: contactOptions(contacts.items) },
        ]}
      />
      <DeleteButton
        endpoint={`${apiBaseUrl}/tasks/${task.id}`}
        redirectTo="/tasks"
        label="Archive task"
        confirmMessage="Archive this task?"
      />
      <section className="card">
        <div className="section-head">
          <h2>{task.title}</h2>
          <Link href="/tasks">Back to list</Link>
        </div>
        <p className="muted">
          {task.state} · {task.priority} · {formatDate(task.createdAt)}
        </p>
        <dl className="stack">
          <div><dt>Project</dt><dd>{task.project?.title ?? "-"}</dd></div>
          <div><dt>Company</dt><dd>{task.company?.name ?? "-"}</dd></div>
          <div><dt>Contact</dt><dd>{task.contact?.fullName ?? "-"}</dd></div>
          <div><dt>Description</dt><dd>{task.description ?? "-"}</dd></div>
          <div><dt>Source</dt><dd>{task.source ?? "-"}</dd></div>
          <div><dt>Due date</dt><dd>{task.dueDate ?? "-"}</dd></div>
        </dl>
      </section>
    </main>
  );
}

async function loadTask(id: string) {
  try {
    return { item: await fetchJson<Task>(`/tasks/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load task.";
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

async function loadCompanies() {
  try {
    return { items: await fetchJson<Company[]>("/companies"), error: null as string | null };
  } catch {
    return { items: [] as Company[], error: "Failed to load companies." };
  }
}

async function loadContacts() {
  try {
    return { items: await fetchJson<Contact[]>("/contacts"), error: null as string | null };
  } catch {
    return { items: [] as Contact[], error: "Failed to load contacts." };
  }
}

function projectOptions(projects: Project[]) {
  return projects.map((project) => ({ value: project.id, label: project.title }));
}

function companyOptions(companies: Company[]) {
  return companies.map((company) => ({ value: company.id, label: company.name }));
}

function contactOptions(contacts: Contact[]) {
  return contacts.map((contact) => ({ value: contact.id, label: contact.fullName }));
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
