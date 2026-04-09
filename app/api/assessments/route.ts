import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase/server";
import { tasks } from "@trigger.dev/sdk";
import type { processAssessment } from "@/lib/jobs/processAssessment";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { title, markingGuideFilePath } = body;

  if (!title || !markingGuideFilePath) {
    return NextResponse.json(
      { error: "title and markingGuideFilePath are required" },
      { status: 400 }
    );
  }

  const supabase = getServiceClient();

  // Create assessment in DRAFT status
  const { data: assessment, error } = await supabase
    .from("assessments")
    .insert({
      title,
      marking_guide_file_path: markingGuideFilePath,
      status: "DRAFT",
      marking_status: "NOT_STARTED",
      assessment_type: "exam_style",
    })
    .select("id")
    .single();

  if (error || !assessment) {
    return NextResponse.json(
      { error: `Failed to create assessment: ${error?.message}` },
      { status: 500 }
    );
  }

  // Trigger processing
  const handle = await tasks.trigger<typeof processAssessment>(
    "process-assessment",
    { assessmentId: assessment.id }
  );

  return NextResponse.json({
    success: true,
    assessmentId: assessment.id,
    triggerId: handle.id,
  });
}
