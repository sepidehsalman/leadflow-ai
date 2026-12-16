import { NextResponse } from "next/server";
import { pool } from "../../../lib/db";

export async function GET() {
  try {
    const result = await pool.query(`
      SELECT
        current_database() AS database,
        NOW() AS server_time,
        (SELECT COUNT(*) FROM leads)::int AS total_leads;
    `);

    return NextResponse.json({
      success: true,
      status: "healthy",
      database: result.rows[0].database,
      server_time: result.rows[0].server_time,
      total_leads: result.rows[0].total_leads,
    });
  } catch (error) {
    console.error("Database health check failed:", error);

    return NextResponse.json(
      {
        success: false,
        status: "unhealthy",
        message: "Database connection failed",
      },
      { status: 503 }
    );
  }
}