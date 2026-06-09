import Link from "next/link";
import { apiBaseUrl } from "../lib/api";

const sections = [
  ["/projects", "Projects"],
  ["/companies", "Companies"],
  ["/contacts", "Contacts"],
  ["/documents", "Documents"],
  ["/request-briefs", "INTAKE"],
  ["/market-briefs", "PULSE"],
  ["/concept-notes", "NOVA"],
  ["/tasks", "Tasks"],
  ["/decisions", "Decisions"],
  ["/audit-logs", "Audit Logs"],
] as const;

export default function HomePage() {
  return (
    <main className="stack">
      <section className="hero card">
        <div>
          <div className="eyebrow">MAIOS V0</div>
          <h2>Bootstrap local stable</h2>
          <p className="muted">
            Dashboard minimal pour valider le noyau métier: projets, entreprises, contacts,
            documents, request briefs, market briefs, concept notes, tâches, décisions et audit logs.
          </p>
        </div>
        <div className="pill-column">
          <a href={`${apiBaseUrl}/health`} target="_blank" rel="noreferrer" className="link-chip">
            API Health
          </a>
          <a href={`${apiBaseUrl}/docs`} target="_blank" rel="noreferrer" className="link-chip">
            Swagger
          </a>
        </div>
      </section>

      <section className="grid">
        {sections.map(([href, label]) => (
          <Link key={href} href={href} className="card nav-card">
            <strong>{label}</strong>
            <span className="muted">Open list and create records</span>
          </Link>
        ))}
      </section>
    </main>
  );
}
