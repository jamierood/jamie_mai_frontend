/**
 * Fix the English assessment to have the correct 5-question structure
 * matching the actual TMC mark scheme.
 *
 * Usage: npx tsx scripts/fix-english-assessment.ts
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

const ENGLISH_ASSESSMENT_ID = "bcac8bec-d70a-4c68-b2ab-6ba654f578ce";
const ENGLISH_SUBMISSION_ID = "1261d926-0a01-4a01-8ba6-c03eda6ea6ac";

// Based on the LLM's response, the mark scheme has 5 questions:
// Q1: Reading comprehension (list 4 things) - short answer, ~4 marks
// Q2: Language analysis - subjective, ~8 marks
// Q3: Structure analysis - subjective, ~8 marks
// Q4: Evaluation/opinion - subjective, ~20 marks
// Q5: Creative writing - subjective, ~40 marks (split AO5/AO6)
// Total: ~80 marks (typical GCSE English Language Paper 1)

const CORRECT_QUESTIONS = [
  {
    question_number: "1",
    question_text: "List four things about the old man from the text.",
    question_category: "objective",
    question_subtype: "short_answer",
    marks: 4,
    criteria: { description: "1 mark per valid point from the text, up to 4 marks" },
  },
  {
    question_number: "2",
    question_text: "How does the writer use language to describe the old man?",
    question_category: "subjective",
    question_subtype: "short_answer",
    marks: 8,
    criteria: { description: "Level-based marking. Analyse language features, effects, word choices." },
  },
  {
    question_number: "3",
    question_text: "How does the writer structure the text to interest the reader?",
    question_category: "subjective",
    question_subtype: "short_answer",
    marks: 8,
    criteria: { description: "Level-based marking. Analyse structural features and their effects." },
  },
  {
    question_number: "4",
    question_text: "To what extent do you agree with the student's statement? Evaluate critically.",
    question_category: "subjective",
    question_subtype: "extended_response",
    marks: 20,
    criteria: { description: "Level-based marking. Evaluate critically with textual references." },
  },
  {
    question_number: "5",
    question_text: "Write a narrative based on the given prompt.",
    question_category: "subjective",
    question_subtype: "extended_response",
    marks: 40,
    criteria: { description: "AO5 Content & Organisation (24 marks) + AO6 Technical Accuracy (16 marks)" },
  },
];

async function main() {
  console.log("\n=== Fixing English Assessment ===\n");

  // 1. Update assessment_json_ai
  const { error: updateErr } = await supabase
    .from("assessments")
    .update({
      assessment_json_ai: { questions: CORRECT_QUESTIONS },
    })
    .eq("id", ENGLISH_ASSESSMENT_ID);

  if (updateErr) throw new Error(`Failed to update assessment: ${updateErr.message}`);
  console.log("✓ Updated assessment_json_ai with 5 questions");

  // 2. Clean up old marking data FIRST (FK dependency)
  await supabase
    .from("submission_marking_summary")
    .delete()
    .eq("submission_id", ENGLISH_SUBMISSION_ID);

  await supabase
    .from("submission_marks")
    .delete()
    .eq("submission_id", ENGLISH_SUBMISSION_ID);

  await supabase
    .from("marking_jobs")
    .delete()
    .eq("submission_id", ENGLISH_SUBMISSION_ID);

  console.log("✓ Cleaned up old marking data");

  // 3. Delete old questions (now safe — no FK references)
  const { error: delErr } = await supabase
    .from("questions")
    .delete()
    .eq("assessment_id", ENGLISH_ASSESSMENT_ID);

  if (delErr) throw new Error(`Failed to delete old questions: ${delErr.message}`);
  console.log("✓ Deleted old question records");

  // 4. Insert correct questions
  const { error: insErr } = await supabase
    .from("questions")
    .insert(
      CORRECT_QUESTIONS.map((q) => ({
        assessment_id: ENGLISH_ASSESSMENT_ID,
        ...q,
      }))
    );

  if (insErr) throw new Error(`Failed to insert questions: ${insErr.message}`);
  console.log("✓ Inserted 5 question records");

  // 5. Reset submission status
  const { error: resetErr } = await supabase
    .from("submissions")
    .update({
      status: "UNPROCESSED",
      progress: 0,
      has_flagged_marks: false,
      gemini_file_uri: null,
      gemini_file_uploaded_at: null,
      marking_completed_at: null,
      marking_failed_at: null,
    })
    .eq("id", ENGLISH_SUBMISSION_ID);

  if (resetErr) throw new Error(`Failed to reset submission: ${resetErr.message}`);
  console.log("✓ Reset submission to UNPROCESSED");

  // Also reset marking guide URI so it re-uploads
  await supabase
    .from("assessments")
    .update({
      gemini_marking_guide_uri: null,
      gemini_marking_guide_uploaded_at: null,
      marking_status: "NOT_STARTED",
    })
    .eq("id", ENGLISH_ASSESSMENT_ID);

  console.log("✓ Reset assessment marking status");

  console.log("\n=== Done! Ready to re-run ===\n");
  console.log("Trigger the marking job again:");
  console.log(`  curl -X POST http://localhost:3000/api/trigger-mark \\`);
  console.log(`    -H "Content-Type: application/json" \\`);
  console.log(`    -H "x-api-key: YOUR_INTERNAL_API_KEY" \\`);
  console.log(`    -d '{"submissionId": "${ENGLISH_SUBMISSION_ID}"}'`);
}

main().catch((err) => {
  console.error("\n✗ Fix failed:", err);
  process.exit(1);
});
