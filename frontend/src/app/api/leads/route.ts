import { NextResponse } from "next/server";
import { pool } from "../../../lib/db";

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT
        id,
        idempotency_key,
        full_name,
        email,
        company,
        phone,
        source,
        message,
        status,
        lead_score,
        lead_category,
        ai_summary,
        ai_reasoning,
        recommended_action,
        score_breakdown,
        ai_qualification_status,
        ai_qualification_attempts,
        ai_qualification_error,
        ai_last_attempt_at,
        hubspot_contact_id,
        hubspot_sync_status,
        hubspot_sync_attempts,
        hubspot_sync_error,
        hubspot_last_attempt_at,
        created_at,
        updated_at,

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
        END AS automation_health

      FROM leads
      ORDER BY created_at DESC;
    `);

    return NextResponse.json(
      {
        success: true,
        total: result.rows.length,
        leads: result.rows,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Failed to retrieve leads:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve leads",
      },
      { status: 500 }
    );
  }
}



export async function POST(request: Request) {
  const webhookUrl = process.env.N8N_LEAD_WEBHOOK_URL;

  if (!webhookUrl) {
    return NextResponse.json(
      {
        success: false,
        message: "Lead intake service is not configured.",
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;

  try {
    const parsed = await request.json();

    if (
      !parsed ||
      typeof parsed !== "object" ||
      Array.isArray(parsed)
    ) {
      throw new Error("Invalid request body");
    }

    body = parsed;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid JSON request body.",
      },
      { status: 400 }
    );
  }

  // Normalize input values
  const clean = (value: unknown): string =>
    typeof value === "string" ? value.trim() : "";

  const lead = {
    idempotency_key: clean(body.idempotency_key),
    full_name: clean(body.full_name),
    email: clean(body.email).toLowerCase(),
    company: clean(body.company),
    phone: clean(body.phone),
    source: clean(body.source) || "manual",
    message: clean(body.message),
    consent: body.consent === true,
  };

  // Server-side validation
  const errors: string[] = [];

  if (!lead.idempotency_key) {
    errors.push("Idempotency key is required.");
  }

  if (!lead.full_name) {
    errors.push("Full name is required.");
  }

  if (
    !lead.email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)
  ) {
    errors.push("A valid email address is required.");
  }

  if (!lead.consent) {
    errors.push("Consent is required.");
  }

  if (lead.full_name.length > 200) {
    errors.push("Full name is too long.");
  }

  if (lead.email.length > 254) {
    errors.push("Email address is too long.");
  }

  if (
    lead.company.length > 200 ||
    lead.phone.length > 50 ||
    lead.source.length > 100 ||
    lead.idempotency_key.length > 200
  ) {
    errors.push("One or more fields exceed the allowed length.");
  }

  if (lead.message.length > 5000) {
    errors.push("Message cannot exceed 5000 characters.");
  }

  if (errors.length > 0) {
    return NextResponse.json(
      {
        success: false,
        message: "Lead validation failed.",
        errors,
      },
      { status: 400 }
    );
  }

  // Forward validated lead to n8n
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(lead),
      cache: "no-store",
      signal: AbortSignal.timeout(60000),
    });

    const rawResponse = await response.text();

    let data;

    try {
      data = JSON.parse(rawResponse);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid response from automation service.",
          status_unknown: true,
          idempotency_key: lead.idempotency_key,
        },
        { status: 502 }
      );
    }

    if (!response.ok || data?.success !== true) {
      return NextResponse.json(
        {
          success: false,
          message: "Automation service could not confirm lead processing.",
          status_unknown: true,
          idempotency_key: lead.idempotency_key,
        },
        { status: 502 }
      );
    }

    // Distinguish lead acceptance from automation success
    const aiStatus = data.lead?.ai_qualification_status;
    const crmStatus = data.lead?.hubspot_sync_status;

    const fullyProcessed =
      aiStatus === "completed" &&
      crmStatus === "synced";

    let message = "Lead saved. Automation is incomplete.";

    if (fullyProcessed) {
      message = "Lead processed and synchronized successfully.";
    } else if (aiStatus === "failed") {
      message = "Lead saved, but AI qualification failed.";
    } else if (crmStatus === "failed") {
      message = "Lead saved, but HubSpot synchronization failed.";
    }

    if (data.is_new === false) {
      message = "This lead submission already exists. " + message;
    }

    return NextResponse.json(
      {
        ...data,
        success: true,
        message,
        fully_processed: fullyProcessed,
      },
      {
        status: data.is_new === true ? 201 : 200,
      }
    );
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      ["TimeoutError", "AbortError"].includes(error.name);

    console.error(
      "Lead intake request failed:",
      error instanceof Error ? error.name : "Unknown error"
    );

    return NextResponse.json(
      {
        success: false,
        message: timedOut
          ? "Automation request timed out. The lead may already be saved."
          : "Unable to confirm lead submission with the automation service.",
        status_unknown: true,
        idempotency_key: lead.idempotency_key,
      },
      { status: timedOut ? 504 : 502 }
    );
  }
}
