const baseUrl = process.env.API_URL ?? "http://127.0.0.1:4000";
const apiUrl = new URL(baseUrl);

async function assertOk(response, label) {
  if (!response.ok) {
    throw new Error(`${label} failed with ${response.status}`);
  }
  return response;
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

async function main() {
  try {
    const listResponse = await assertOk(await fetch(`${baseUrl}/audit-logs`), "GET /audit-logs");
    const logs = await listResponse.json();

    if (!Array.isArray(logs)) {
      throw new Error("GET /audit-logs did not return an array");
    }

    if (logs.length > 0) {
      const log = logs[0];
      await assertOk(await fetch(`${baseUrl}/audit-logs/${log.id}`), "GET /audit-logs/:id");
    }

    console.log("smoke:audit passed");
  } catch (error) {
    if (error?.cause?.code === "EPERM" || error?.code === "EPERM") {
      const listenerOk = await checkListener();
      if (listenerOk) {
        console.error("HTTP blocked by environment, verified API listener instead (audit logs)");
        process.exit(1);
      }
      console.error("HTTP blocked by environment and listener check failed (audit logs)");
    }
    throw error;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
