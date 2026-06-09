import Link from "next/link";
import { ResourceForm } from "../../components/resource-form";
import { fetchJson } from "../../lib/api";
import { apiBaseUrl } from "../../lib/api";

type Company = { id: string; name: string };
type Contact = {
  id: string;
  fullName: string;
  status: string;
  lifecycleStage: string;
  createdAt: string;
  company?: Company | null;
  nextAction?: string | null;
};

export default async function ContactsPage() {
  const [contacts, companies] = await Promise.all([loadContacts(), loadCompanies()]);

  return (
    <main className="stack">
      <ResourceForm
        title="Create Contact"
        endpoint={`${apiBaseUrl}/contacts`}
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

      <section className="card">
        <div className="section-head">
          <h2>Contacts</h2>
          <Link href="/">Back home</Link>
        </div>
        {contacts.error ? <p className="error">{contacts.error}</p> : null}
        {!contacts.error && contacts.items.length === 0 ? <p className="muted">No contacts yet.</p> : null}
        <div className="list">
          {contacts.items.map((contact) => (
            <Link key={contact.id} href={`/contacts/${contact.id}`} className="item item-link">
              <strong>{contact.fullName}</strong>
              <p className="muted">
                {contact.status} · {contact.lifecycleStage} · {formatDate(contact.createdAt)}
              </p>
              <p className="muted">{contact.company?.name ?? "No company"}</p>
              {contact.nextAction ? <p>{contact.nextAction}</p> : null}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadContacts() {
  try {
    return { items: await fetchJson<Contact[]>("/contacts"), error: null as string | null };
  } catch {
    return { items: [] as Contact[], error: "Failed to load contacts." };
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
