import { NextRequest, NextResponse } from "next/server";
import { tasks } from "@trigger.dev/sdk";
import type { batchMarkAssessment } from "@/lib/jobs/batchMarkAssessment";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const handle = await tasks.trigger<typeof batchMarkAssessment>(
    "batch-mark-assessment",
    { assessmentId: id }
  );

  return NextResponse.json({
    success: true,
    triggerId: handle.id,
    assessmentId: id,
  });
}
