import { NextRequest, NextResponse } from "next/server";

/**
 * Cron endpoint to trigger daily digest generation.
 *
 * Configure DIGEST_PIPELINE_URL in environment to point to:
 * - Modal.com serverless function
 * - Railway/Fly.io hosted service
 * - Or any endpoint that runs the Python pipeline
 *
 * For local testing, you can run the pipeline directly:
 * python scripts/generate_digest.py
 */

const CRON_SECRET = process.env.CRON_SECRET;
const PIPELINE_URL = process.env.DIGEST_PIPELINE_URL;
const PIPELINE_TOKEN = process.env.DIGEST_PIPELINE_TOKEN;

export async function GET(request: NextRequest) {
  // Verify cron secret (Vercel sends this header)
  const authHeader = request.headers.get("authorization");
  if (CRON_SECRET && authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    if (!PIPELINE_URL) {
      return NextResponse.json(
        {
          error: "Pipeline not configured",
          message:
            "Set DIGEST_PIPELINE_URL environment variable to your Python pipeline endpoint",
          hint: "For local testing, run: python scripts/generate_digest.py",
        },
        { status: 503 },
      );
    }

    console.log(`[Cron] Triggering digest pipeline at ${PIPELINE_URL}`);

    const response = await fetch(PIPELINE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(PIPELINE_TOKEN && { Authorization: `Bearer ${PIPELINE_TOKEN}` }),
      },
      body: JSON.stringify({
        triggered_at: new Date().toISOString(),
        source: "vercel-cron",
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error(`[Cron] Pipeline error: ${error}`);
      return NextResponse.json(
        {
          error: "Pipeline failed",
          status: response.status,
          message: error,
        },
        { status: 502 },
      );
    }

    const result = await response.json();
    console.log(`[Cron] Pipeline completed successfully`);

    return NextResponse.json({
      success: true,
      triggered_at: new Date().toISOString(),
      pipeline_response: result,
    });
  } catch (error) {
    console.error("[Cron] Error triggering pipeline:", error);
    return NextResponse.json(
      {
        error: "Failed to trigger pipeline",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

// Also support POST for manual triggers
export async function POST(request: NextRequest) {
  return GET(request);
}
