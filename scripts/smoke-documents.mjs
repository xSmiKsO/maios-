const baseUrl = process.env.API_URL ?? "http://127.0.0.1:4000";
const apiUrl = new URL(baseUrl);

async function waitForHealth() {
  let lastError = null;
  for (let i = 0; i < 30; i += 1) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) return { ok: true };
      lastError = new Error(`API health endpoint responded ${response.status}`);
    } catch (error) {
      lastError = error;
      if (error?.cause?.code === "EPERM" || error?.code === "EPERM") {
        return { ok: false, error };
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  return { ok: false, error: lastError ?? new Error("API health endpoint did not become ready") };
}

async function checkListener() {
  const net = await import("node:net");
  return await new Promise((resolve) => {
    const socket = net.createConnection({ host: apiUrl.hostname, port: Number(apiUrl.port || 4000) });
    socket.setTimeout(1000);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => resolve(false));
  });
}

async function assertOk(response, label) {
  if (!response.ok) {
    throw new Error(`${label} failed with ${response.status}`);
  }
  return response;
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${expected}, got ${actual}`);
  }
}

function pickActive(items) {
  return items.find((item) => item.status !== "ARCHIVED") ?? items[0] ?? null;
}

async function main() {
  const health = await waitForHealth();
  if (!health.ok) {
    const error = health.error;
    if (error?.cause?.code === "EPERM" || error?.code === "EPERM") {
      const listenerOk = await checkListener();
      if (listenerOk) {
        console.error("HTTP blocked by environment, verified API listener instead (documents)");
        process.exit(1);
      }
      console.error("HTTP blocked by environment and listener check failed (documents)");
      throw error;
    }
    throw error;
  }

  const projects = await assertOk(await fetch(`${baseUrl}/projects`), "GET /projects").then((response) => response.json());
  const companies = await assertOk(await fetch(`${baseUrl}/companies`), "GET /companies").then((response) => response.json());

  const project = pickActive(projects);
  const company = pickActive(companies);
  if (!project || !company) {
    throw new Error("smoke:documents requires at least one project and one company");
  }

  const document = await assertOk(
    await fetch(`${baseUrl}/documents`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Smoke Document",
        type: "BRIEF",
        url: "https://example.com/smoke-document",
        source: "smoke-documents",
        status: "ACTIVE",
        lifecycleStage: "DISCOVERED",
        confidenceScore: 77,
        projectId: project.id,
        companyId: company.id,
        metadata: { smoke: true, phase: "create" },
      }),
    }),
    "POST /documents",
  ).then((response) => response.json());

  const fetchedDocument = await assertOk(await fetch(`${baseUrl}/documents/${document.id}`), "GET /documents/:id").then((response) =>
    response.json(),
  );
  assertEqual(fetchedDocument.title, "Smoke Document", "Document title after create");

  await assertOk(
    await fetch(`${baseUrl}/documents/${document.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Smoke Document Updated", source: "smoke-documents-updated" }),
    }),
    "PATCH /documents/:id",
  );

  const patchedDocument = await assertOk(
    await fetch(`${baseUrl}/documents/${document.id}`),
    "GET /documents/:id after patch",
  ).then((response) => response.json());
  assertEqual(patchedDocument.title, "Smoke Document Updated", "Document title after patch");
  assertEqual(patchedDocument.source, "smoke-documents-updated", "Document source after patch");

  await assertOk(
    await fetch(`${baseUrl}/documents/${document.id}`, { method: "DELETE" }),
    "DELETE /documents/:id",
  );

  const deletedDocument = await assertOk(
    await fetch(`${baseUrl}/documents/${document.id}`),
    "GET /documents/:id after delete",
  ).then((response) => response.json());
  assertEqual(deletedDocument.status, "ARCHIVED", "Document status after delete");

  console.log("smoke:documents passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
