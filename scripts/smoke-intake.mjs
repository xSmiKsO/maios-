const baseUrl = process.env.API_URL ?? "http://127.0.0.1:4000";
const apiUrl = new URL(baseUrl);

async function waitForHealth() {
  let lastError = null;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) {
        return { ok: true };
      }

      lastError = new Error(`API health endpoint responded ${response.status}`);
    } catch (error) {
      lastError = error;
      if (isEperm(error)) {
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

function isEperm(error) {
  return error?.cause?.code === "EPERM" || error?.code === "EPERM";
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
    if (isEperm(health.error)) {
      const listenerOk = await checkListener();
      if (listenerOk) {
        console.error("HTTP blocked by environment, verified API listener instead (intake)");
      } else {
        console.error("HTTP blocked by environment and listener check failed (intake)");
      }
      process.exit(1);
    }

    throw health.error;
  }

  const projectResponse = await assertOk(await fetch(`${baseUrl}/projects`), "GET /projects");
  const projects = await projectResponse.json();
  const project = pickActive(projects);
  if (!project) {
    throw new Error("smoke:intake requires at least one project");
  }

  const requestBrief = await assertOk(
    await fetch(`${baseUrl}/request-briefs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Smoke Request Brief",
        requestType: "EVENT_CONCEPT",
        clientType: "Internal",
        industry: "Events / B2B / Media / Tourism",
        geography: "Morocco",
        objective: "Validate intake flow",
        targetAudience: "Internal leadership",
        initialIdea: "An event concept request",
        clarifiedNeed: "Need qualification before strategy",
        expectedDeliverables: { items: ["Qualified need", "Next steps"] },
        constraints: { budget: "TBD" },
        assumptions: { status: "Needs validation" },
        budgetRange: "TBD",
        timeline: "Q3 2026",
        source: "smoke-intake",
        status: "NEEDS_REVIEW",
        confidenceScore: 79,
        projectId: project.id,
      }),
    }),
    "POST /request-briefs",
  ).then((response) => response.json());

  const filteredRequestBriefs = await assertOk(
    await fetch(`${baseUrl}/request-briefs?projectId=${encodeURIComponent(project.id)}`),
    "GET /request-briefs?projectId",
  ).then((response) => response.json());
  if (!filteredRequestBriefs.some((item) => item.id === requestBrief.id)) {
    throw new Error("Filtered request briefs did not include the created request brief");
  }

  const searchedRequestBriefs = await assertOk(
    await fetch(`${baseUrl}/request-briefs?q=${encodeURIComponent("Smoke Request Brief")}`),
    "GET /request-briefs?q",
  ).then((response) => response.json());
  if (!searchedRequestBriefs.some((item) => item.id === requestBrief.id)) {
    throw new Error("Search request briefs did not include the created request brief");
  }

  const statusRequestBriefs = await assertOk(
    await fetch(`${baseUrl}/request-briefs?status=NEEDS_REVIEW`),
    "GET /request-briefs?status",
  ).then((response) => response.json());
  if (!statusRequestBriefs.some((item) => item.id === requestBrief.id)) {
    throw new Error("Status request briefs did not include the created request brief");
  }

  const fetched = await assertOk(
    await fetch(`${baseUrl}/request-briefs/${requestBrief.id}`),
    "GET /request-briefs/:id",
  ).then((response) => response.json());
  assertEqual(fetched.title, "Smoke Request Brief", "RequestBrief title after create");

  await assertOk(
    await fetch(`${baseUrl}/request-briefs/${requestBrief.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ clarifiedNeed: "Updated by smoke:intake" }),
    }),
    "PATCH /request-briefs/:id",
  );

  const patched = await assertOk(
    await fetch(`${baseUrl}/request-briefs/${requestBrief.id}`),
    "GET /request-briefs/:id after patch",
  ).then((response) => response.json());
  assertEqual(patched.clarifiedNeed, "Updated by smoke:intake", "RequestBrief clarifiedNeed after patch");

  await assertOk(
    await fetch(`${baseUrl}/request-briefs/${requestBrief.id}`, { method: "DELETE" }),
    "DELETE /request-briefs/:id",
  );

  const deleted = await assertOk(
    await fetch(`${baseUrl}/request-briefs/${requestBrief.id}`),
    "GET /request-briefs/:id after delete",
  ).then((response) => response.json());
  assertEqual(deleted.status, "ARCHIVED", "RequestBrief status after delete");

  console.log("smoke:intake passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
