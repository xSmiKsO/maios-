import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "../../../components/delete-button";
import { ResourceForm } from "../../../components/resource-form";
import { fetchJson } from "../../../lib/api";
import { apiBaseUrl } from "../../../lib/api";

type Company = { id: string; name: string };
type Contact = {
  id: string;
  fullName: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  linkedinUrl?: string | null;
  source?: string | null;
  status: string;
  lifecycleStage: string;
  confidenceScore?: number;
  nextAction?: string | null;
  company?: Company | null;
  createdAt: string;
};

type LoadResult = {
  item: Contact | null;
  error: string | null;
};

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [result, companies] = await Promise.all([loadContact(id), loadCompanies()]);

  if (result.error === "not-found") notFound();
  if (result.error) return <main className="card error">{result.error}</main>;

  const contact = result.item;
  if (!contact) {
    return <main className="card error">Failed to load contact.</main>;
  }

  return (
    <main className="stack">
      <ResourceForm
        title="Edit Contact"
        endpoint={`${apiBaseUrl}/contacts/${contact.id}`}
        method="PATCH"
        submitLabel="Update contact"
        onSuccess="reload"
        defaults={{
          companyId: contact.company?.name ? contact.company.id : "",
          firstName: contact.firstName ?? "",
          lastName: contact.lastName ?? "",
          fullName: contact.fullName,
          email: contact.email ?? "",
          phone: contact.phone ?? "",
          jobTitle: contact.jobTitle ?? "",
          linkedinUrl: contact.linkedinUrl ?? "",
          source: contact.source ?? "",
          status: contact.status,
          lifecycleStage: contact.lifecycleStage,
          confidenceScore: contact.confidenceScore?.toString() ?? "",
          nextAction: contact.nextAction ?? "",
        }}
        fields={[
          { name: "companyId", label: "Company", type: "select", options: companyOptions(companies.items) },
          { name: "firstName", label: "First name", type: "text" },
          { name: "lastName", label: "Last name", type: "text" },
          { name: "fullName", label: "Full name", type: "text", required: true },
          { name: "email", label: "Email", type: "text" },
          { name: "phone", label: "Phone", type: "text" },
          { name: "jobTitle", label: "Job title", type: "text" },
          { name: "linkedinUrl", label: "LinkedIn", type: "url" },
          { name: "source", label: "Source", type: "text" },
          { name: "status", label: "Status", type: "text" },
          { name: "lifecycleStage", label: "Lifecycle", type: "text" },
          { name: "confidenceScore", label: "Confidence", type: "number" },
          { name: "nextAction", label: "Next action", type: "text" },
        ]}
      />
      <DeleteButton
        endpoint={`${apiBaseUrl}/contacts/${contact.id}`}
        redirectTo="/contacts"
        label="Archive contact"
        confirmMessage="Archive this contact?"
      />
      <section className="card">
        <div className="section-head">
          <h2>{contact.fullName}</h2>
          <Link href="/contacts">Back to list</Link>
        </div>
        <p className="muted">
          {contact.status} · {contact.lifecycleStage} · {formatDate(contact.createdAt)}
        </p>
        <dl className="stack">
          <div><dt>Company</dt><dd>{contact.company?.name ?? "-"}</dd></div>
          <div><dt>Email</dt><dd>{contact.email ?? "-"}</dd></div>
          <div><dt>Phone</dt><dd>{contact.phone ?? "-"}</dd></div>
          <div><dt>Job title</dt><dd>{contact.jobTitle ?? "-"}</dd></div>
          <div><dt>LinkedIn</dt><dd>{contact.linkedinUrl ?? "-"}</dd></div>
          <div><dt>Source</dt><dd>{contact.source ?? "-"}</dd></div>
          <div><dt>Confidence</dt><dd>{contact.confidenceScore ?? "-"}</dd></div>
          <div><dt>Next action</dt><dd>{contact.nextAction ?? "-"}</dd></div>
        </dl>
      </section>
    </main>
  );
}

async function loadContact(id: string) {
  try {
    return { item: await fetchJson<Contact>(`/contacts/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load contact.";
    return { item: null, error: message } satisfies LoadResult;
  }
}

async function loadCompanies() {
  try {
    return { items: await fetchJson<Company[]>("/companies"), error: null as string | null };
  } catch {
    return { items: [] as Company[], error: "Failed to load companies." };
  }
}

function companyOptions(companies: Company[]) {
  return companies.map((company) => ({ value: company.id, label: company.name }));
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
