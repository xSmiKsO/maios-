import { Worker } from "bullmq";
import { prisma } from "@maios/database";
import { redisConnection } from "./queues.js";

const worker = new Worker(
  "enrichment",
  async (job) => {
    if (job.name === "company-basic-enrichment") {
      const companyId = job.data.companyId as string;
      const company = await prisma.company.findUnique({ where: { id: companyId } });

      if (!company) {
        throw new Error(`Company not found: ${companyId}`);
      }

      // Placeholder V0: no autonomous enrichment.
      // Later: MERLIN can enrich with validated sources and confidence scores.
      return {
        companyId,
        status: "skipped",
        reason: "MERLIN enrichment is not enabled in V0 starter.",
      };
    }

    throw new Error(`Unknown job name: ${job.name}`);
  },
  { connection: redisConnection },
);

worker.on("completed", (job) => {
  console.log(`Job completed: ${job.id}`);
});

worker.on("failed", (job, error) => {
  console.error(`Job failed: ${job?.id}`, error);
});

console.log("MAIOS worker started.");
