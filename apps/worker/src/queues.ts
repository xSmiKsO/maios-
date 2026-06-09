import { Queue } from "bullmq";
import Redis from "ioredis";

const RedisClient = Redis as unknown as new (
  url: string,
  options: { maxRetriesPerRequest: null },
) => object;

export const redisConnection = new RedisClient(process.env.REDIS_URL ?? "redis://localhost:6379", {
  maxRetriesPerRequest: null,
});

export const enrichmentQueue = new Queue("enrichment", {
  connection: redisConnection,
});
