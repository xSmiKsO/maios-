import Link from "next/link";
import { fetchJson } from "../../lib/api";
import { formatDateTime } from "../../lib/format";

type AuditActor = { id: string; name?: string | null; email?: string | null };
type AuditLog = {
  id: string;
  action: string;
  objectType: string;
  objectId: string;
  actor?: AuditActor | null;
  createdAt: string;
};

export default async function AuditLogsPage() {
  const logs = await loadAuditLogs();

  return (
    <main className="stack">
      <section className="card">
        <div className="section-head">
          <h2>Audit Logs</h2>
          <Link href="/">Back home</Link>
        </div>
        {logs.length === 0 ? <p className="muted">No audit logs yet.</p> : null}
        <div className="list">
          {logs.map((log) => (
            <Link key={log.id} href={`/audit-logs/${log.id}`} className="item item-link">
              <strong>{log.action}</strong>
              <p className="muted">
                {log.objectType} · {log.objectId} · {formatDateTime(log.createdAt)}
              </p>
              <p className="muted">{log.actor?.name ?? log.actor?.email ?? "System"}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

async function loadAuditLogs() {
  try {
    return await fetchJson<AuditLog[]>("/audit-logs");
  } catch {
    return [] as AuditLog[];
  }
}
