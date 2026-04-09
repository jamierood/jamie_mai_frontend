import { NextRequest, NextResponse } from "next/server";
import { tasks } from "@trigger.dev/sdk";
import type { markSubmission } from "@/lib/jobs/markSubmission";

export async function POST(request: NextRequest) {
  // Simple API key check for development/testing
  const apiKey = request.headers.get("x-api-key");
  if (apiKey !== process.env.INTERNAL_API_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { submissionId } = body;

  if (!submissionId) {
    return NextResponse.json(
      { error: "submissionId is required" },
      { status: 400 }
    );
  }

  const handle = await tasks.trigger<typeof markSubmission>(
    "mark-submission",
    { submissionId }
  );

  return NextResponse.json({
    success: true,
    triggerId: handle.id,
    submissionId,
  });
}
