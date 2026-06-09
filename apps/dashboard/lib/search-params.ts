export type SearchParams = Record<string, string | string[] | undefined> | Promise<Record<string, string | string[] | undefined>> | undefined;

export async function resolveSearchParams(searchParams: SearchParams) {
  return (await searchParams) ?? {};
}

export function readSearchParam(searchParams: Record<string, string | string[] | undefined>, key: string) {
  const value = searchParams[key];
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

export function buildQueryString(params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") {
      continue;
    }

    query.set(key, String(value));
  }

  const result = query.toString();
  return result ? `?${result}` : "";
}
