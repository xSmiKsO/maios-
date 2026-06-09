export const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`API error on ${path}: ${response.status}`);
  }

  return response.json() as Promise<T>;
}
