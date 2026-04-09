/**
 * Seed script: Upload Chemistry marking guide + submission and create
 * assessment/submission records for testing the assessment processing pipeline.
 *
 * Usage: npx tsx scripts/seed-chemistry-test.ts
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";

// Load env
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

const MARKING_GUIDE =
  "/Users/JK/OneDrive/Jono/Marking.ai/PDF/Marking guides/Chemistry/AQA-8462-1F-Final-MS-Jun24-v1.0.pdf";
const SUBMISSION =
  "/Users/JK/OneDrive/Jono/Marking.ai/PDF/Marking guides/Chemistry/sub_scan_2025-02-28-10-44-34.pdf";

async function uploadFile(bucket: string, storagePath: string, localPath: string) {
  const fileBuffer = fs.readFileSync(localPath);
  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, fileBuffer, { contentType: "application/pdf", upsert: true });

  if (error) throw new Error(`Upload failed for ${storagePath}: ${error.message}`);
  console.log(`  Uploaded ${bucket}/${storagePath}`);
  return storagePath;
}

async function main() {
  console.log("\n=== Chemistry Test Setup ===\n");

  // 1. Upload files
  console.log("Uploading files...");
  const guidePath = await uploadFile(
    "marking-guides",
    "test/chemistry-aqa-8462-1f-ms-jun24.pdf",
    MARKING_GUIDE
  );
  const subPath = await uploadFile(
    "submissions",
    "test/chemistry-student-scan.pdf",
    SUBMISSION
  );

  // 2. Create assessment — status DRAFT so processAssessment can extract questions
  console.log("\nCreating assessment...");
  const { data: assessment, error: aErr } = await supabase
    .from("assessments")
    .insert({
      title: "AQA Chemistry 8462/1F — June 2024",
      assessment_type: "exam_style",
      marking_guide_file_path: guidePath,
      marking_status: "NOT_STARTED",
      status: "DRAFT",
      // No assessment_json_ai — processAssessment will extract it!
    })
    .select("id")
    .single();

  if (aErr || !assessment) throw new Error(`Failed: ${aErr?.message}`);
  console.log(`  Assessment: ${assessment.id}`);

  // 3. Create submission
  const { data: submission, error: sErr } = await supabase
    .from("submissions")
    .insert({
      assessment_id: assessment.id,
      student_name: "Chemistry Student 1",
      file_path: subPath,
      status: "UNPROCESSED",
    })
    .select("id")
    .single();

  if (sErr || !submission) throw new Error(`Failed: ${sErr?.message}`);
  console.log(`  Submission: ${submission.id}`);

  // 4. Print next steps
  const apiKey = env.INTERNAL_API_KEY ?? "YOUR_INTERNAL_API_KEY";
  console.log("\n=== Ready! ===\n");
  console.log("Step 1 — Extract questions from marking guide:");
  console.log(`  curl -X POST http://localhost:3000/api/trigger-process-assessment \\`);
  console.log(`    -H "Content-Type: application/json" \\`);
  console.log(`    -H "x-api-key: ${apiKey}" \\`);
  console.log(`    -d '{"assessmentId": "${assessment.id}"}'`);
  console.log("\nStep 2 — After processing completes, mark the submission:");
  console.log(`  curl -X POST http://localhost:3000/api/trigger-mark \\`);
  console.log(`    -H "Content-Type: application/json" \\`);
  console.log(`    -H "x-api-key: ${apiKey}" \\`);
  console.log(`    -d '{"submissionId": "${submission.id}"}'`);
  console.log("\nStep 3 — View results at:");
  console.log(`  http://localhost:3000/assessments/${assessment.id}`);
  console.log(`  http://localhost:3000/submissions/${submission.id}`);
}

main().catch((err) => {
  console.error("\nFailed:", err);
  process.exit(1);
});
