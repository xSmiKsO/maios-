"use client";

import { useState } from "react";

type DeleteButtonProps = {
  endpoint: string;
  redirectTo: string;
  label: string;
  confirmMessage: string;
};

export function DeleteButton({ endpoint, redirectTo, label, confirmMessage }: DeleteButtonProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    if (!window.confirm(confirmMessage)) {
      return;
    }

    setPending(true);
    setError(null);

    const response = await fetch(endpoint, { method: "DELETE" });
    setPending(false);

    if (!response.ok && response.status !== 204) {
      setError(`Delete failed: ${response.status}`);
      return;
    }

    window.location.assign(redirectTo);
  }

  return (
    <div className="stack">
      <button type="button" className="button button-danger" disabled={pending} onClick={onClick}>
        {pending ? "Deleting..." : label}
      </button>
      {error ? <p className="error">{error}</p> : null}
    </div>
  );
}
