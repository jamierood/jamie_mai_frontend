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

const ID = "1440351c-89e3-4567-a911-fdab2d374538";

async function main() {
  const { data: a } = await supabase.from("assessments").select("title, status, assessment_type, assessment_json_ai").eq("id", ID).single();
  console.log("\n=== Assessment ===");
  console.log(`Title: ${a?.title}`);
  console.log(`Status: ${a?.status}`);
  console.log(`Type: ${a?.assessment_type}`);

  const jsonAi = a?.assessment_json_ai as any;
  if (jsonAi?.questions) {
    console.log(`\nExtracted ${jsonAi.questions.length} questions (total marks: ${jsonAi.total_marks})`);
    console.log(`Extraction notes: ${jsonAi.extraction_notes}`);
    for (const q of jsonAi.questions) {
      console.log(`  Q${q.question_number}: ${q.question_category}/${q.question_subtype} | ${q.marks}m | conf=${q.confidence} | ${q.question_text.substring(0, 80)}...`);
    }
  } else {
    console.log("No assessment_json_ai found — extraction did not write data.");
  }

  const { data: questions } = await supabase.from("questions").select("*").eq("assessment_id", ID).order("question_number");
  console.log(`\nQuestions table: ${questions?.length ?? 0} rows`);
}

main().catch(console.error);
