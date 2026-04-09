import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { submissions } = body as {
    submissions: Array<{ studentName: string; filePath: string }>;
  };

  if (!submissions || submissions.length === 0) {
    return NextResponse.json(
      { error: "submissions array is required" },
      { status: 400 }
    );
  }

  const supabase = getServiceClient();

  // Verify assessment exists and is READY
  const { data: assessment } = await supabase
    .from("assessments")
    .select("status")
    .eq("id", id)
    .single();

  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }

  if (assessment.status !== "READY") {
    return NextResponse.json(
      { error: `Cannot add submissions: assessment status is '${assessment.status}', expected 'READY'` },
      { status: 400 }
    );
  }

  // Create submission records
  const { data, error } = await supabase
    .from("submissions")
    .insert(
      submissions.map((s) => ({
        assessment_id: id,
        student_name: s.studentName,
        file_path: s.filePath,
        status: "UNPROCESSED",
      }))
    )
    .select("id, student_name");

  if (error) {
    return NextResponse.json(
      { error: `Failed to create submissions: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    submissionsCreated: data?.length ?? 0,
    submissions: data,
  });
}
