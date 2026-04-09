import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = getServiceClient();

  // Verify assessment is in REVIEW status
  const { data: assessment } = await supabase
    .from("assessments")
    .select("status")
    .eq("id", id)
    .single();

  if (!assessment) {
    return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
  }

  if (assessment.status !== "REVIEW") {
    return NextResponse.json(
      { error: `Cannot confirm: status is '${assessment.status}', expected 'REVIEW'` },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("assessments")
    .update({ status: "READY", updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: `Failed to confirm: ${error.message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, status: "READY" });
}
