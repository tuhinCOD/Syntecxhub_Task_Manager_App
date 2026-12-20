import { Queue } from "bullmq";

import { redis } from "@/framework/redis/redis.js";

export const taskQueue = new Queue("default", {
  connection: redis,
});

export async function taskJob(data: Record<string, unknown> = {}) {
  return taskQueue.add("task", data);
}
