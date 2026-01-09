/**
 * Monthly Cron Job - Research Paper Discovery
 *
 * Runs on the 1st of every month at midnight UTC
 * Discovers papers from the last 30 days and adds to pending queue
 *
 * Schedule: "0 0 1 * *" (minute hour dayOfMonth month dayOfWeek)
 */

import { NextResponse } from "next/server";

export async function GET(req: Request) {
  // Verify cron secret in production
  const authHeader = req.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    console.error("Unauthorized cron request");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  console.log("=== MONTHLY RESEARCH DISCOVERY CRON ===");
  console.log(`Started at: ${new Date().toISOString()}`);

  try {
    // Call the discovery endpoint internally
    const baseUrl = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000";

    const response = await fetch(`${baseUrl}/api/admin/discover-papers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        daysBack: 30, // Last 30 days for ongoing discovery
        maxPerQuery: 10,
      }),
    });

    const data = await response.json();

    console.log("=== CRON COMPLETE ===");
    console.log(`Discovered: ${data.discovered}`);
    console.log(`New papers: ${data.newPapers}`);
    console.log(`Total pending: ${data.totalPending}`);

    return NextResponse.json({
      success: true,
      message: "Monthly research discovery completed",
      discovered: data.discovered,
      newPapers: data.newPapers,
      totalPending: data.totalPending,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Cron job failed:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Cron job failed",
      },
      { status: 500 },
    );
  }
}
