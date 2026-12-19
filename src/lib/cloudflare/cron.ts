import type { D1Database, R2Bucket } from "./env";

export interface CronWorkerEnv {
  DB?: D1Database;
  MEDIA_BUCKET?: R2Bucket;
}

export interface CronSummary {
  ranAt: string;
  prunedRateLimits: number;
  tomorrowsAppointments: number;
  dueLeadFollowUps: number;
}

/**
 * Daily Cloudflare Cron Trigger maintenance:
 * 1. Prunes expired D1 login_attempts rows older than 24 hours.
 * 2. Computes tomorrow's active appointments and due lead follow-ups.
 * 3. Persists audit log in D1 cron_runs and archives JSON snapshot in R2.
 */
export async function runScheduledMaintenance(
  cronName: string,
  scheduledTime: number,
  env: CronWorkerEnv
): Promise<CronSummary | null> {
  if (!env.DB) return null;

  const now = new Date(scheduledTime || Date.now());
  const cutoffIso = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
  const todayIso = now.toISOString().slice(0, 10);
  const tomorrowIso = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const cleaned = await env.DB.prepare("DELETE FROM login_attempts WHERE updated_at < ?")
    .bind(cutoffIso)
    .run();

  const upcoming = await env.DB.prepare(
    `SELECT COUNT(*) AS cnt FROM bookings
     WHERE event_date = ? AND status IN ('PENDING', 'CONFIRMED', 'RESCHEDULED')`
  )
    .bind(tomorrowIso)
    .first<{ cnt: number }>();

  const dueLeads = await env.DB.prepare(
    `SELECT COUNT(*) AS cnt FROM leads
     WHERE follow_up_date IS NOT NULL AND follow_up_date <= ?
       AND status NOT IN ('CONVERTED', 'LOST')`
  )
    .bind(todayIso)
    .first<{ cnt: number }>();

  const summary = {
    prunedRateLimits: Number(cleaned.meta?.changes || 0),
    tomorrowsAppointments: Number(upcoming?.cnt || 0),
    dueLeadFollowUps: Number(dueLeads?.cnt || 0),
  };

  await env.DB.prepare(
    "INSERT INTO cron_runs (id, job_name, ran_at, summary_json) VALUES (?, ?, ?, ?)"
  )
    .bind(
      crypto.randomUUID(),
      cronName || "daily-maintenance",
      now.toISOString(),
      JSON.stringify(summary)
    )
    .run();

  if (env.MEDIA_BUCKET) {
    await env.MEDIA_BUCKET.put(
      `cron-logs/${todayIso}.json`,
      JSON.stringify({ ranAt: now.toISOString(), ...summary }),
      { httpMetadata: { contentType: "application/json" } }
    );
  }

  return {
    ranAt: now.toISOString(),
    ...summary,
  };
}
