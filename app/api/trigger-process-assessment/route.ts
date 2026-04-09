import { NextRequest, NextResponse } from "next/server";
import { tasks } from "@trigger.dev/sdk";
import type { processAssessment } from "@/lib/jobs/processAssessment";

export async function POST(request: NextRequest) {
  // Simple API key check for development/testing
  const apiKey = request.headers.get("x-api-key");
  if (apiKey !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { assessmentId } = body;

  if (!assessmentId) {
    return NextResponse.json(
      { error: "assessmentId is required" },
      { status: 400 }
    );
  }

  const handle = await tasks.trigger<typeof processAssessment>(
    "process-assessment",
    { assessmentId }
  );

  return NextResponse.json({
    success: true,
    triggerId: handle.id,
    assessmentId,
  });
}
