import { NextRequest, NextResponse } from "next/server";
import { tasks } from "@trigger.dev/sdk";
import type { batchMarkAssessment } from "@/lib/jobs/batchMarkAssessment";

export async function POST(request: NextRequest) {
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

  const handle = await tasks.trigger<typeof batchMarkAssessment>(
    "batch-mark-assessment",
    { assessmentId }
  );

  return NextResponse.json({
    success: true,
    triggerId: handle.id,
    assessmentId,
  });
}
