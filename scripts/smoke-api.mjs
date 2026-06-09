const baseUrl = process.env.API_URL ?? "http://127.0.0.1:4000";

async function waitForHealth() {
  for (let i = 0; i < 30; i += 1) {
    try {
      const response = await fetch(`${baseUrl}/health`);
      if (response.ok) {
        return;
      }
    } catch {
      // retry
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error("API health endpoint did not become ready");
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

async function main() {
  await waitForHealth();

  const listPaths = ["/projects", "/companies", "/contacts", "/tasks", "/decisions"];
  for (const path of listPaths) {
    await assertOk(await fetch(`${baseUrl}${path}`), `GET ${path}`);
  }

  const project = await assertOk(
    await fetch(`${baseUrl}/projects`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "API Smoke Project",
        kind: "INTERNAL",
        description: "Created by smoke:api",
        source: "smoke-api",
        status: "ACTIVE",
        lifecycleStage: "DISCOVERED",
        confidenceScore: 70,
        nextAction: "Validate CRUD endpoints",
      }),
    }),
    "POST /projects",
  ).then((response) => response.json());

  const searchedProjects = await assertOk(
    await fetch(`${baseUrl}/projects?q=${encodeURIComponent("API Smoke Project")}`),
    "GET /projects?q",
  ).then((response) => response.json());
  if (!searchedProjects.some((item) => item.id === project.id)) {
    throw new Error("Search projects did not include the created project");
  }

  await assertOk(
    await fetch(`${baseUrl}/projects/${project.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nextAction: "Updated by smoke:api" }),
    }),
    "PATCH /projects/:id",
  );
  const patchedProject = await assertOk(await fetch(`${baseUrl}/projects/${project.id}`), "GET /projects/:id after patch").then((response) =>
    response.json(),
  );
  assertEqual(patchedProject.nextAction, "Updated by smoke:api", "Project nextAction");

  const company = await assertOk(
    await fetch(`${baseUrl}/companies`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Smoke Company",
        country: "Morocco",
        city: "Casablanca",
        sector: "Events",
        source: "smoke-api",
        status: "ACTIVE",
        lifecycleStage: "VALIDATED",
        confidenceScore: 80,
        relevanceScore: 85,
        nextAction: "Check company CRUD",
      }),
    }),
    "POST /companies",
  ).then((response) => response.json());

  await assertOk(
    await fetch(`${baseUrl}/companies/${company.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nextAction: "Updated by smoke:api" }),
    }),
    "PATCH /companies/:id",
  );
  const patchedCompany = await assertOk(await fetch(`${baseUrl}/companies/${company.id}`), "GET /companies/:id after patch").then((response) =>
    response.json(),
  );
  assertEqual(patchedCompany.nextAction, "Updated by smoke:api", "Company nextAction");

  const contact = await assertOk(
    await fetch(`${baseUrl}/contacts`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        companyId: company.id,
        firstName: "Samir",
        lastName: "Benali",
        fullName: "Samir Benali",
        email: "samir.benali@example.com",
        phone: "+212600000001",
        jobTitle: "Partnership Manager",
        source: "smoke-api",
        status: "ACTIVE",
        lifecycleStage: "CONTACT_READY",
        confidenceScore: 75,
        nextAction: "Validate contact CRUD",
      }),
    }),
    "POST /contacts",
  ).then((response) => response.json());

  await assertOk(
    await fetch(`${baseUrl}/contacts/${contact.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nextAction: "Updated by smoke:api" }),
    }),
    "PATCH /contacts/:id",
  );
  const patchedContact = await assertOk(await fetch(`${baseUrl}/contacts/${contact.id}`), "GET /contacts/:id after patch").then((response) =>
    response.json(),
  );
  assertEqual(patchedContact.nextAction, "Updated by smoke:api", "Contact nextAction");

  const task = await assertOk(
    await fetch(`${baseUrl}/tasks`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Smoke Task",
        description: "Created by smoke:api",
        state: "TODO",
        priority: "HIGH",
        source: "smoke-api",
        projectId: project.id,
        companyId: company.id,
        contactId: contact.id,
      }),
    }),
    "POST /tasks",
  ).then((response) => response.json());

  await assertOk(
    await fetch(`${baseUrl}/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Smoke Task Updated" }),
    }),
    "PATCH /tasks/:id",
  );
  const patchedTask = await assertOk(await fetch(`${baseUrl}/tasks/${task.id}`), "GET /tasks/:id after patch").then((response) =>
    response.json(),
  );
  assertEqual(patchedTask.title, "Smoke Task Updated", "Task title");

  const decision = await assertOk(
    await fetch(`${baseUrl}/decisions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: "Smoke Decision",
        context: "API smoke test",
        decision: "Keep MAIOS V0 on Prisma 6",
        rationale: "Stable bootstrap is the priority.",
        source: "smoke-api",
        projectId: project.id,
      }),
    }),
    "POST /decisions",
  ).then((response) => response.json());

  await assertOk(
    await fetch(`${baseUrl}/decisions/${decision.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ rationale: "Updated by smoke:api" }),
    }),
    "PATCH /decisions/:id",
  );
  const patchedDecision = await assertOk(await fetch(`${baseUrl}/decisions/${decision.id}`), "GET /decisions/:id after patch").then((response) =>
    response.json(),
  );
  assertEqual(patchedDecision.rationale, "Updated by smoke:api", "Decision rationale");

  const checks = [
    [`/projects/${project.id}`, "GET /projects/:id"],
    [`/companies/${company.id}`, "GET /companies/:id"],
    [`/contacts/${contact.id}`, "GET /contacts/:id"],
    [`/tasks/${task.id}`, "GET /tasks/:id"],
    [`/decisions/${decision.id}`, "GET /decisions/:id"],
  ];

  for (const [path, label] of checks) {
    await assertOk(await fetch(`${baseUrl}${path}`), label);
  }

  await assertOk(
    await fetch(`${baseUrl}/tasks/${task.id}`, { method: "DELETE" }),
    "DELETE /tasks/:id",
  );
  const deletedTask = await assertOk(await fetch(`${baseUrl}/tasks/${task.id}`), "GET /tasks/:id after delete").then((response) =>
    response.json(),
  );
  assertEqual(deletedTask.status, "ARCHIVED", "Task status after delete");

  await assertOk(
    await fetch(`${baseUrl}/contacts/${contact.id}`, { method: "DELETE" }),
    "DELETE /contacts/:id",
  );
  const deletedContact = await assertOk(await fetch(`${baseUrl}/contacts/${contact.id}`), "GET /contacts/:id after delete").then((response) =>
    response.json(),
  );
  assertEqual(deletedContact.status, "ARCHIVED", "Contact status after delete");

  await assertOk(
    await fetch(`${baseUrl}/companies/${company.id}`, { method: "DELETE" }),
    "DELETE /companies/:id",
  );
  const deletedCompany = await assertOk(await fetch(`${baseUrl}/companies/${company.id}`), "GET /companies/:id after delete").then((response) =>
    response.json(),
  );
  assertEqual(deletedCompany.status, "ARCHIVED", "Company status after delete");

  await assertOk(
    await fetch(`${baseUrl}/projects/${project.id}`, { method: "DELETE" }),
    "DELETE /projects/:id",
  );
  const deletedProject = await assertOk(await fetch(`${baseUrl}/projects/${project.id}`), "GET /projects/:id after delete").then((response) =>
    response.json(),
  );
  assertEqual(deletedProject.status, "ARCHIVED", "Project status after delete");

  const archivedProjects = await assertOk(
    await fetch(`${baseUrl}/projects?status=ARCHIVED`),
    "GET /projects?status",
  ).then((response) => response.json());
  if (!archivedProjects.some((item) => item.id === project.id)) {
    throw new Error("Status projects did not include the archived project");
  }

  await fetch(`${baseUrl}/decisions/${decision.id}`, { method: "DELETE" }).then(async (response) => {
    if (response.status !== 204 && response.status !== 404) {
      throw new Error(`DELETE /decisions/:id failed with ${response.status}`);
    }
  });
  const deletedDecisionResponse = await fetch(`${baseUrl}/decisions/${decision.id}`);
  if (deletedDecisionResponse.status !== 404) {
    throw new Error(`Decision should be deleted, got ${deletedDecisionResponse.status}`);
  }

  console.log("smoke:api passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
