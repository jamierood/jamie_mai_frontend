/**
 * Inspect marking results for a job.
 * Usage: npx tsx scripts/inspect-results.ts <marking_job_id>
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

const dotenvPath = path.resolve(__dirname, "../.env.local");
const envContent = fs.readFileSync(dotenvPath, "utf-8");
const env: Record<string, string> = {};
for (const line of envContent.split("\n")) {
  const match = line.match(/^([^#=]+)=(.*)$/);
  if (match) env[match[1].trim()] = match[2].trim();
}

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const jobId = process.argv[2] || "0cba98db-0b13-45d4-b2b6-8a8a8257a245";

  // Get the job
  const { data: job } = await supabase
    .from("marking_jobs")
    .select("*")
    .eq("id", jobId)
    .single();

  console.log("\n=== Marking Job ===");
  console.log("Status:", job?.status);
  console.log("Pipeline step:", job?.last_pipeline_step);
  console.log("Error:", job?.error_code, job?.error_message);

  // Get marks
  const { data: marks } = await supabase
    .from("submission_marks")
    .select("question_number, question_id, mark_awarded, mark_total, mark_breakdown, student_answer, flags, requires_review, strategy_id")
    .eq("marking_job_id", jobId)
    .order("question_number");

  console.log("\n=== Submission Marks ===");
  console.log(`Total questions returned: ${marks?.length}`);
  for (const m of marks ?? []) {
    console.log(`\n  Q${m.question_number}:`);
    console.log(`    Mark: ${m.mark_awarded}/${m.mark_total}`);
    console.log(`    Question ID linked: ${m.question_id ?? "NONE"}`);
    console.log(`    Flags: ${m.flags?.length ? m.flags.join(", ") : "none"}`);
    console.log(`    Answer preview: ${(m.student_answer ?? "").substring(0, 100)}...`);
    console.log(`    Breakdown: ${(m.mark_breakdown ?? "").substring(0, 150)}...`);
  }

  // Get summary
  const { data: summary } = await supabase
    .from("submission_marking_summary")
    .select("*")
    .eq("marking_job_id", jobId)
    .single();

  console.log("\n=== Summary ===");
  console.log(`Total: ${summary?.total_mark_awarded}/${summary?.total_mark_available}`);
  console.log(`Percentage: ${summary?.percentage}%`);
  console.log(`Flagged: ${summary?.questions_flagged}`);

  // Get assessment questions
  const { data: submission } = await supabase
    .from("submissions")
    .select("assessment_id")
    .eq("id", job?.submission_id)
    .single();

  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("assessment_id", submission?.assessment_id);

  console.log("\n=== Questions in DB ===");
  for (const q of questions ?? []) {
    console.log(`  Q${q.question_number}: ${q.question_category}/${q.question_subtype}, ${q.marks} marks`);
  }

  // Get assessment_json_ai
  const { data: assessment } = await supabase
    .from("assessments")
    .select("assessment_json_ai")
    .eq("id", submission?.assessment_id)
    .single();

  const jsonQuestions = (assessment?.assessment_json_ai as any)?.questions ?? [];
  console.log("\n=== Questions in assessment_json_ai ===");
  for (const q of jsonQuestions) {
    console.log(`  Q${q.question_number}: ${q.question_category}/${q.question_subtype}, ${q.marks} marks`);
  }
}

main().catch(console.error);
