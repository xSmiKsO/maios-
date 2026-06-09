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

function assertContainsMarkdown(text, heading, label) {
  if (!text.includes(heading) || !text.trim().startsWith("#")) {
    throw new Error(`${label}: expected markdown starting with ${heading}`);
  }
}

function pickActive(items) {
  return items.find((item) => item.status !== "ARCHIVED") ?? items[0] ?? null;
}

async function fetchJson(path, label) {
  return await assertOk(await fetch(`${baseUrl}${path}`), label).then((response) => response.json());
}

async function main() {
  const created = {
    projectId: null,
    requestBriefId: null,
    marketBriefId: null,
    conceptNoteId: null,
  };

  const health = await waitForHealth();
  if (!health.ok) {
    if (isEperm(health.error)) {
      const listenerOk = await checkListener();
      if (listenerOk) {
        console.error("HTTP blocked by environment, verified API listener instead (exports)");
      } else {
        console.error("HTTP blocked by environment and listener check failed (exports)");
      }
      process.exit(1);
    }

    throw health.error;
  }

  try {
    const project = await assertOk(
      await fetch(`${baseUrl}/projects`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Smoke Export Project",
          kind: "INTERNAL",
          description: "Created by smoke:exports",
          source: "smoke-exports",
          status: "ACTIVE",
          lifecycleStage: "DISCOVERED",
          confidenceScore: 81,
          nextAction: "Validate Markdown exports",
        }),
      }),
      "POST /projects",
    ).then((response) => response.json());
    created.projectId = project.id;

    const requestBrief = await assertOk(
      await fetch(`${baseUrl}/request-briefs`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Smoke Request Brief Export",
          requestType: "EVENT_CONCEPT",
          clientType: "Internal",
          industry: "Events / B2B / Media / Tourism",
          geography: "Morocco",
          objective: "Validate request brief export",
          targetAudience: "Internal leadership",
          initialIdea: "A request brief for export testing",
          clarifiedNeed: "Need qualification before solutioning",
          expectedDeliverables: { items: ["Qualified need", "Export markdown"] },
          constraints: { budget: "TBD" },
          assumptions: { status: "Needs validation" },
          budgetRange: "TBD",
          timeline: "Q3 2026",
          source: "smoke-exports",
          status: "NEEDS_REVIEW",
          confidenceScore: 80,
          projectId: project.id,
        }),
      }),
      "POST /request-briefs",
    ).then((response) => response.json());
    created.requestBriefId = requestBrief.id;

    const marketBrief = await assertOk(
      await fetch(`${baseUrl}/market-briefs`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Smoke Market Brief Export",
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
    created.marketBriefId = marketBrief.id;

    const conceptNote = await assertOk(
      await fetch(`${baseUrl}/concept-notes`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: "Smoke Concept Note Export",
          concept: "A smoke concept note for MAIOS export testing.",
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
    created.conceptNoteId = conceptNote.id;

    const exportsToCheck = [
      [`/request-briefs/${requestBrief.id}/export.md`, "# Request Brief:"],
      [`/market-briefs/${marketBrief.id}/export.md`, "# Market Brief:"],
      [`/concept-notes/${conceptNote.id}/export.md`, "# Concept Note:"],
      [`/projects/${project.id}/export.md`, "# Project:"],
    ];

    for (const [path, heading] of exportsToCheck) {
      const response = await assertOk(await fetch(`${baseUrl}${path}`), `GET ${path}`);
      const contentType = response.headers.get("content-type") ?? "";
      if (!contentType.includes("text/markdown") && !contentType.includes("text/plain")) {
        throw new Error(`${path} returned unexpected content-type ${contentType}`);
      }
      const body = await response.text();
      assertContainsMarkdown(body, heading, path);
    }

    console.log("smoke:exports passed");
  } finally {
    if (created.conceptNoteId) {
      await fetch(`${baseUrl}/concept-notes/${created.conceptNoteId}`, { method: "DELETE" }).catch(() => {});
    }
    if (created.marketBriefId) {
      await fetch(`${baseUrl}/market-briefs/${created.marketBriefId}`, { method: "DELETE" }).catch(() => {});
    }
    if (created.requestBriefId) {
      await fetch(`${baseUrl}/request-briefs/${created.requestBriefId}`, { method: "DELETE" }).catch(() => {});
    }
    if (created.projectId) {
      await fetch(`${baseUrl}/projects/${created.projectId}`, { method: "DELETE" }).catch(() => {});
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
