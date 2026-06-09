type StatusBadgeProps = {
  status?: string | null;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  if (!status) {
    return <span className="badge">-</span>;
  }

  return <span className="badge">{status}</span>;
}
