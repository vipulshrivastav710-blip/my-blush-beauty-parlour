import openNextWorker, {
  DOQueueHandler,
  DOShardedTagCache,
  BucketCachePurge,
} from "./.open-next/worker.js";
import { runScheduledMaintenance, type CronWorkerEnv } from "./src/lib/cloudflare/cron";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge };

interface ScheduledController {
  cron: string;
  scheduledTime: number;
}

interface WorkerExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

/**
 * Custom Cloudflare Worker wrapping OpenNext's Next.js 16 fetch handler
 * with scheduled Cron Triggers for rate-limit cleanup & daily appointment audits.
 */
const worker = {
  fetch: openNextWorker.fetch,

  async scheduled(
    controller: ScheduledController,
    env: CronWorkerEnv,
    ctx: WorkerExecutionContext
  ): Promise<void> {
    ctx.waitUntil(runScheduledMaintenance(controller.cron, controller.scheduledTime, env));
  },
};

export default worker;
