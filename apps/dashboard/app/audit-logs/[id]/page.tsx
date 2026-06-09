import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchJson } from "../../../lib/api";
import { formatDateTime } from "../../../lib/format";

type AuditActor = { id: string; name?: string | null; email?: string | null };
type AuditLog = {
  id: string;
  action: string;
  objectType: string;
  objectId: string;
  before?: unknown;
  after?: unknown;
  metadata?: unknown;
  actor?: AuditActor | null;
  createdAt: string;
};

type LoadResult = {
  item: AuditLog | null;
  error: string | null;
};

export default async function AuditLogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await loadAuditLog(id);

  if (result.error === "not-found") notFound();
  if (result.error) return <main className="card error">{result.error}</main>;

  const log = result.item;
  if (!log) return <main className="card error">Failed to load audit log.</main>;

  return (
    <main className="stack">
      <section className="card">
        <div className="section-head">
          <h2>{log.action}</h2>
          <Link href="/audit-logs">Back to list</Link>
        </div>
        <p className="muted">
          {log.objectType} · {log.objectId} · {formatDateTime(log.createdAt)}
        </p>
        <dl className="stack">
          <div><dt>Actor</dt><dd>{log.actor?.name ?? log.actor?.email ?? "System"}</dd></div>
          <div><dt>Before</dt><dd><pre>{formatJson(log.before)}</pre></dd></div>
          <div><dt>After</dt><dd><pre>{formatJson(log.after)}</pre></dd></div>
          <div><dt>Metadata</dt><dd><pre>{formatJson(log.metadata)}</pre></dd></div>
        </dl>
      </section>
    </main>
  );
}

async function loadAuditLog(id: string) {
  try {
    return { item: await fetchJson<AuditLog>(`/audit-logs/${id}`), error: null } satisfies LoadResult;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("404") ? "not-found" : "Failed to load audit log.";
    return { item: null, error: message } satisfies LoadResult;
  }
}

function formatJson(value: unknown) {
  return value ? JSON.stringify(value, null, 2) : "-";
}
