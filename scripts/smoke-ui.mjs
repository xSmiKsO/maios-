const baseUrl = process.env.DASHBOARD_URL ?? "http://127.0.0.1:3001";
const paths = [
  "/",
  "/projects",
  "/companies",
  "/contacts",
  "/documents",
  "/request-briefs",
  "/market-briefs",
  "/concept-notes",
  "/tasks",
  "/decisions",
  "/audit-logs",
];
const dashboardUrl = new URL(baseUrl);
const dashboardPort = Number(dashboardUrl.port || 3001);

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function tryFetch(path) {
  const response = await fetch(`${baseUrl}${path}`);
  if (!response.ok) {
    throw new Error(`GET ${path} failed with ${response.status}`);
  }
}

async function checkListener() {
  const net = await import("node:net");
  return await new Promise((resolve) => {
    const socket = net.createConnection({ host: dashboardUrl.hostname, port: dashboardPort });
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

async function main() {
  let lastError = null;

  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      for (const path of paths) {
        await tryFetch(path);
      }

      console.log(`smoke:ui passed via HTTP (${baseUrl})`);
      return;
    } catch (error) {
      lastError = error;
      if (error?.cause?.code === "EPERM" || error?.code === "EPERM") {
      const listenerOk = await checkListener();
      if (listenerOk) {
        console.error(`HTTP blocked by environment, verified port listener instead (${baseUrl})`);
        process.exit(1);
      }
      console.error(`HTTP blocked by environment and listener check failed (${baseUrl})`);
      break;
    }
      if (attempt < 5) {
        await sleep(500);
      }
    }
  }

  throw lastError ?? new Error("smoke:ui failed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
