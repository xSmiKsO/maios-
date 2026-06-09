"use client";

import { useState, type FormEvent } from "react";

type Field =
  | {
      name: string;
      label: string;
      type: "text" | "number" | "url" | "textarea" | "json";
      required?: boolean;
      placeholder?: string;
    }
  | { name: string; label: string; type: "select"; required?: boolean; options: Array<{ value: string; label: string }> };

type Props = {
  title: string;
  endpoint: string;
  fields: Field[];
  defaults?: Record<string, string>;
  method?: "POST" | "PATCH";
  submitLabel?: string;
  onSuccess?: "redirect" | "reload";
};

export function ResourceForm({
  title,
  endpoint,
  fields,
  defaults = {},
  method = "POST",
  submitLabel,
  onSuccess = "redirect",
}: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setError(null);
    setMessage(null);

    const formData = new FormData(form);
    const payload: Record<string, unknown> = {};

    for (const field of fields) {
      const value = formData.get(field.name);
      if (value === null || value === "") continue;

      if (field.type === "number") {
        payload[field.name] = Number(value);
        continue;
      }

      if (field.type === "json") {
        try {
          payload[field.name] = JSON.parse(String(value));
        } catch {
          setPending(false);
          setError(`Save failed: invalid JSON in ${field.label}`);
          return;
        }
        continue;
      }

      payload[field.name] = value;
    }

    const response = await fetch(endpoint, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    setPending(false);

    if (!response.ok) {
      setError(`Save failed: ${response.status}`);
      return;
    }

    const created = (await response.json()) as { id?: string; title?: string; name?: string };
    setMessage(`${method === "PATCH" ? "Updated" : "Created"} ${created.title ?? created.name ?? title}.`);
    form.reset();
    if (onSuccess === "reload") {
      window.location.reload();
      return;
    }

    if (created.id) {
      window.location.assign(`${new URL(endpoint).pathname}/${created.id}`);
    }
  }

  return (
    <form className="form card" onSubmit={onSubmit}>
      <h3>{title}</h3>
      <div className="form-grid">
        {fields.map((field) => (
          <label className="field" key={field.name}>
            <span>{field.label}</span>
            {field.type === "textarea" || field.type === "json" ? (
              <textarea name={field.name} defaultValue={defaults[field.name] ?? ""} required={field.required} />
            ) : field.type === "select" ? (
              <select name={field.name} defaultValue={defaults[field.name] ?? ""} required={field.required}>
                <option value="">Select…</option>
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                name={field.name}
                type={field.type}
                placeholder={"placeholder" in field ? field.placeholder : undefined}
                defaultValue={defaults[field.name] ?? ""}
                required={field.required}
              />
            )}
          </label>
        ))}
      </div>
      <button type="submit" disabled={pending} className="button">
        {pending ? "Saving..." : submitLabel ?? (method === "PATCH" ? "Update" : "Create")}
      </button>
      {message ? <p className="success">{message}</p> : null}
      {error ? <p className="error">{error}</p> : null}
    </form>
  );
}
