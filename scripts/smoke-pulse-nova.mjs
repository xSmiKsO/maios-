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
        console.error("HTTP blocked by environment, verified API listener instead (pulse/nova)");
      } else {
        console.error("HTTP blocked by environment and listener check failed (pulse/nova)");
      }
      process.exit(1);
    }

    throw health.error;
  }

  const projectResponse = await assertOk(await fetch(`${baseUrl}/projects`), "GET /projects");
  const projects = await projectResponse.json();
  const project = pickActive(projects);
  if (!project) {
    throw new Error("smoke:pulse-nova requires at least one project");
  }

  const marketBrief = await assertOk(
    await fetch(`${baseUrl}/market-briefs`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Smoke Market Brief",
        market: "Morocco",
        pestel: {
          political: "Stable",
          economic: "Growing",
          social: "Network-driven",
        },
        keyTrends: [{ name: "B2B events", direction: "up" }],
        opportunityScore: 73,
        recommendation: "Smoke recommendation",
        sources: [{ label: "Smoke source", url: "https://example.com/market-brief" }],
        confidenceScore: 77,
        status: "ACTIVE",
        projectId: project.id,
      }),
    }),
    "POST /market-briefs",
  ).then((response) => response.json());

  const filteredMarketBriefs = await assertOk(
    await fetch(`${baseUrl}/market-briefs?projectId=${encodeURIComponent(project.id)}`),
    "GET /market-briefs?projectId",
  ).then((response) => response.json());
  if (!filteredMarketBriefs.some((item) => item.id === marketBrief.id)) {
    throw new Error("Filtered market briefs did not include the created market brief");
  }

  const searchedMarketBriefs = await assertOk(
    await fetch(`${baseUrl}/market-briefs?q=${encodeURIComponent("Smoke Market Brief")}`),
    "GET /market-briefs?q",
  ).then((response) => response.json());
  if (!searchedMarketBriefs.some((item) => item.id === marketBrief.id)) {
    throw new Error("Search market briefs did not include the created market brief");
  }

  const statusMarketBriefs = await assertOk(
    await fetch(`${baseUrl}/market-briefs?status=ACTIVE`),
    "GET /market-briefs?status",
  ).then((response) => response.json());
  if (!statusMarketBriefs.some((item) => item.id === marketBrief.id)) {
    throw new Error("Status market briefs did not include the created market brief");
  }

  const fetchedMarketBrief = await assertOk(
    await fetch(`${baseUrl}/market-briefs/${marketBrief.id}`),
    "GET /market-briefs/:id",
  ).then((response) => response.json());
  assertEqual(fetchedMarketBrief.title, "Smoke Market Brief", "MarketBrief title after create");

  await assertOk(
    await fetch(`${baseUrl}/market-briefs/${marketBrief.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ recommendation: "Updated by smoke:pulse-nova" }),
    }),
    "PATCH /market-briefs/:id",
  );

  const patchedMarketBrief = await assertOk(
    await fetch(`${baseUrl}/market-briefs/${marketBrief.id}`),
    "GET /market-briefs/:id after patch",
  ).then((response) => response.json());
  assertEqual(patchedMarketBrief.recommendation, "Updated by smoke:pulse-nova", "MarketBrief recommendation after patch");

  await assertOk(
    await fetch(`${baseUrl}/market-briefs/${marketBrief.id}`, { method: "DELETE" }),
    "DELETE /market-briefs/:id",
  );

  const deletedMarketBrief = await assertOk(
    await fetch(`${baseUrl}/market-briefs/${marketBrief.id}`),
    "GET /market-briefs/:id after delete",
  ).then((response) => response.json());
  assertEqual(deletedMarketBrief.status, "ARCHIVED", "MarketBrief status after delete");

  const conceptNote = await assertOk(
    await fetch(`${baseUrl}/concept-notes`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Smoke Concept Note",
        concept: "A smoke concept note for MAIOS.",
        personas: [{ name: "Organizer" }],
        storytelling: "Initial storytelling",
        sponsorFit: [{ score: 8 }],
        mediaFit: [{ score: 7 }],
        hypotheses: [{ name: "Alignment improves adoption" }],
        confidenceScore: 74,
        status: "ACTIVE",
        projectId: project.id,
      }),
    }),
    "POST /concept-notes",
  ).then((response) => response.json());

  const filteredConceptNotes = await assertOk(
    await fetch(`${baseUrl}/concept-notes?projectId=${encodeURIComponent(project.id)}`),
    "GET /concept-notes?projectId",
  ).then((response) => response.json());
  if (!filteredConceptNotes.some((item) => item.id === conceptNote.id)) {
    throw new Error("Filtered concept notes did not include the created concept note");
  }

  const searchedConceptNotes = await assertOk(
    await fetch(`${baseUrl}/concept-notes?q=${encodeURIComponent("Smoke Concept Note")}`),
    "GET /concept-notes?q",
  ).then((response) => response.json());
  if (!searchedConceptNotes.some((item) => item.id === conceptNote.id)) {
    throw new Error("Search concept notes did not include the created concept note");
  }

  const statusConceptNotes = await assertOk(
    await fetch(`${baseUrl}/concept-notes?status=ACTIVE`),
    "GET /concept-notes?status",
  ).then((response) => response.json());
  if (!statusConceptNotes.some((item) => item.id === conceptNote.id)) {
    throw new Error("Status concept notes did not include the created concept note");
  }

  const fetchedConceptNote = await assertOk(
    await fetch(`${baseUrl}/concept-notes/${conceptNote.id}`),
    "GET /concept-notes/:id",
  ).then((response) => response.json());
  assertEqual(fetchedConceptNote.title, "Smoke Concept Note", "ConceptNote title after create");

  await assertOk(
    await fetch(`${baseUrl}/concept-notes/${conceptNote.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ storytelling: "Updated by smoke:pulse-nova" }),
    }),
    "PATCH /concept-notes/:id",
  );

  const patchedConceptNote = await assertOk(
    await fetch(`${baseUrl}/concept-notes/${conceptNote.id}`),
    "GET /concept-notes/:id after patch",
  ).then((response) => response.json());
  assertEqual(patchedConceptNote.storytelling, "Updated by smoke:pulse-nova", "ConceptNote storytelling after patch");

  await assertOk(
    await fetch(`${baseUrl}/concept-notes/${conceptNote.id}`, { method: "DELETE" }),
    "DELETE /concept-notes/:id",
  );

  const deletedConceptNote = await assertOk(
    await fetch(`${baseUrl}/concept-notes/${conceptNote.id}`),
    "GET /concept-notes/:id after delete",
  ).then((response) => response.json());
  assertEqual(deletedConceptNote.status, "ARCHIVED", "ConceptNote status after delete");

  console.log("smoke:pulse-nova passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
