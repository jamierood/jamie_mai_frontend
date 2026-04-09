/**
 * Inspect batch marking results for the maths assessment.
 * Usage: npx tsx scripts/inspect-batch-results.ts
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

const MATHS_ASSESSMENT_ID = "3c7259e7-9cd6-4a8d-b02d-32ea8d4e05f4";

async function main() {
  // Assessment status
  const { data: assessment } = await supabase
    .from("assessments")
    .select("title, marking_status")
    .eq("id", MATHS_ASSESSMENT_ID)
    .single();

  console.log(`\n=== ${assessment?.title} ===`);
  console.log(`Marking status: ${assessment?.marking_status}\n`);

  // All submissions
  const { data: submissions } = await supabase
    .from("submissions")
    .select("id, student_name, status, progress")
    .eq("assessment_id", MATHS_ASSESSMENT_ID)
    .order("student_name");

  for (const sub of submissions ?? []) {
    const { data: summary } = await supabase
      .from("submission_marking_summary")
      .select("total_mark_awarded, total_mark_available, percentage, questions_flagged")
      .eq("submission_id", sub.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    const { data: marks } = await supabase
      .from("submission_marks")
      .select("question_number, mark_awarded, mark_total, flags, requires_review, student_answer")
      .eq("submission_id", sub.id)
      .order("created_at", { ascending: false })
      .limit(1);

    const mark = marks?.[0];
    console.log(`${sub.student_name}: ${sub.status} | ${summary?.total_mark_awarded ?? "?"}/${summary?.total_mark_available ?? "?"} (${summary?.percentage ?? "?"}%) | Flagged: ${summary?.questions_flagged ?? 0}`);
    if (mark) {
      console.log(`  Q${mark.question_number}: ${mark.mark_awarded}/${mark.mark_total} | Answer: ${(mark.student_answer ?? "").substring(0, 80)}...`);
    }
  }

  // Jobs
  const { data: jobs } = await supabase
    .from("marking_jobs")
    .select("id, submission_id, status, error_code, last_pipeline_step")
    .in("submission_id", (submissions ?? []).map(s => s.id));

  const failed = (jobs ?? []).filter(j => j.status === "FAILED");
  const complete = (jobs ?? []).filter(j => j.status === "COMPLETE");
  console.log(`\nJobs: ${complete.length} complete, ${failed.length} failed`);
  for (const f of failed) {
    console.log(`  FAILED: ${f.id} at step ${f.last_pipeline_step} — ${f.error_code}`);
  }
}

main().catch(console.error);
