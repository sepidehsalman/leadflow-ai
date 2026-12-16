import { NextResponse } from "next/server";
import { pool } from "../../../lib/db";

export async function GET() {
  try {
    const result = await pool.query(`
      WITH classified_leads AS (
        SELECT *,
          CASE
            WHEN ai_qualification_status = 'processing'
              AND ai_last_attempt_at <= NOW() - INTERVAL '30 minutes'
              THEN 'stuck'

            WHEN hubspot_sync_status = 'processing'
              AND hubspot_last_attempt_at <= NOW() - INTERVAL '30 minutes'
              THEN 'stuck'

            WHEN ai_qualification_status = 'failed'
              OR hubspot_sync_status = 'failed'
              THEN 'failed'

            WHEN ai_qualification_status = 'completed'
              AND hubspot_sync_status = 'synced'
              THEN 'healthy'

            WHEN ai_qualification_status = 'processing'
              OR hubspot_sync_status = 'processing'
              THEN 'processing'

            ELSE 'pending'
          END AS automation_health,

          CASE
            WHEN consent = TRUE
              AND idempotency_key IS NOT NULL
              AND idempotency_key <> ''
              AND ai_qualification_status IN ('pending', 'failed')
              AND ai_qualification_attempts < 3
              AND (
                ai_last_attempt_at IS NULL
                OR ai_last_attempt_at <= NOW() - INTERVAL '15 minutes'
              )
              THEN 'ai_retry'

            WHEN consent = TRUE
              AND idempotency_key IS NOT NULL
              AND idempotency_key <> ''
              AND ai_qualification_status = 'completed'
              AND hubspot_sync_status IN ('pending', 'failed')
              AND hubspot_sync_attempts < 3
              AND (
                hubspot_last_attempt_at IS NULL
                OR hubspot_last_attempt_at <= NOW() - INTERVAL '15 minutes'
              )
              THEN 'crm_retry'

            ELSE NULL
          END AS recovery_type

        FROM leads
      )

      SELECT
        COUNT(*)::int AS total_leads,

        COUNT(*) FILTER (
          WHERE automation_health = 'healthy'
        )::int AS healthy,

        COUNT(*) FILTER (
          WHERE automation_health = 'failed'
        )::int AS failed,

        COUNT(*) FILTER (
          WHERE automation_health = 'stuck'
        )::int AS stuck,

        COUNT(*) FILTER (
          WHERE automation_health = 'processing'
        )::int AS processing,

        COUNT(*) FILTER (
          WHERE automation_health = 'pending'
        )::int AS pending,

        COUNT(*) FILTER (
          WHERE ai_qualification_status = 'failed'
        )::int AS ai_failed,

        COUNT(*) FILTER (
          WHERE hubspot_sync_status = 'failed'
        )::int AS crm_failed,

        COUNT(*) FILTER (
          WHERE recovery_type IS NOT NULL
        )::int AS recoverable,

        COUNT(*) FILTER (
          WHERE recovery_type = 'ai_retry'
        )::int AS ai_recoverable,

        COUNT(*) FILTER (
          WHERE recovery_type = 'crm_retry'
        )::int AS crm_recoverable

      FROM classified_leads;
    `);

    const stats = result.rows[0];

    return NextResponse.json(
      {
        success: true,
        stats,
        checked_at: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Automation health check failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve automation health",
      },
      { status: 500 }
    );
  }
}