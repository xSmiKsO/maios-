import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { fetchJson } from "../../lib/api";
import { apiBaseUrl } from "../../lib/api";

type Project = { id: string; title: string };
type Company = { id: string; name: string };
type Contact = { id: string; fullName: string };
type Task = {
  id: string;
  title: string;
  state: string;
  priority: string;
  createdAt: string;
  project?: Project | null;
  company?: Company | null;
  contact?: Contact | null;
};

export default async function TasksPage() {
  const [tasks, projects, companies, contacts] = await Promise.all([
    loadTasks(),
    loadProjects(),
    loadCompanies(),
    loadContacts(),
  ]);

  return (
    <main className="stack">
      <ResourceForm
        title="Create Task"
        endpoint={`${apiBaseUrl}/tasks`}
        fields={[
          { name: "title", label: "Title", type: "text", required: true },
          { name: "description", label: "Description", type: "textarea" },
          { name: "state", label: "State", type: "text" },
          { name: "priority", label: "Priority", type: "text" },
          { name: "source", label: "Source", type: "text" },
          { name: "projectId", label: "Project", type: "select", options: projectOptions(projects.items) },
          { name: "companyId", label: "Company", type: "select", options: companyOptions(companies.items) },
          { name: "contactId", label: "Contact", type: "select", options: contactOptions(contacts.items) },
        ]}
      />

      <section className="card">
        <div className="section-head">
          <h2>Tasks</h2>
          <Link href="/">Back home</Link>
        </div>
        {tasks.error ? <p className="error">{tasks.error}</p> : null}
        {!tasks.error && tasks.items.length === 0 ? <p className="muted">No tasks yet.</p> : null}
        <div className="list">
          {tasks.items.map((task) => (
            <Link key={task.id} href={`/tasks/${task.id}`} className="item item-link">
              <strong>{task.title}</strong>
              <p className="muted">
                {task.state} · {task.priority} · {formatDate(task.createdAt)}
              </p>
              <p className="muted">{task.project?.title ?? "No project"}{task.company?.name ? ` · ${task.company.name}` : ""}</p>
              {task.contact?.fullName ? <p className="muted">{task.contact.fullName}</p> : null}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadTasks() {
  try {
    return { items: await fetchJson<Task[]>("/tasks"), error: null as string | null };
  } catch {
    return { items: [] as Task[], error: "Failed to load tasks." };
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
