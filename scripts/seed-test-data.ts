/**
 * Seed script: Uploads test PDFs to Supabase Storage and creates
 * assessment + submission records for end-to-end pipeline testing.
 *
 * Usage: npx tsx scripts/seed-test-data.ts
 *
 * Creates:
 * - 1 English assessment (TMC Full mock) with 1 submission
 * - 1 Maths assessment (Q35, 6 marks) with 7 submissions (bulk)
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

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// PDF file paths
const ENGLISH_MARKING_GUIDE =
  "/Users/JK/OneDrive/Jono/Marking.ai/PDF/Marking guides/Customer MGs/TMC/Full mock/Marking AI Mark Scheme.pdf";
const ENGLISH_SUBMISSION =
  "/Users/JK/OneDrive/Jono/Marking.ai/PDF/Marking guides/Customer MGs/TMC/Full mock/Marking AI redacted student response.pdf";
const MATHS_MARKING_GUIDE =
  "/Users/JK/OneDrive/Jono/Marking.ai/PDF/Marking guides/v2/Success academies/Maths/Q35/Question_35__6_marks_MG.pdf";
const MATHS_SUBMISSIONS =
  "/Users/JK/OneDrive/Jono/Marking.ai/PDF/Marking guides/v2/Success academies/Maths/Q35/Q35_7students_merged.pdf";

async function uploadFile(
  bucket: string,
  storagePath: string,
  localPath: string
): Promise<string> {
  const fileBuffer = fs.readFileSync(localPath);
  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, fileBuffer, {
      contentType: "application/pdf",
      upsert: true,
    });

  if (error) {
    throw new Error(`Upload failed for ${storagePath}: ${error.message}`);
  }

  console.log(`  ✓ Uploaded ${bucket}/${storagePath}`);
  return storagePath;
}

async function main() {
  console.log("\n=== Marking.ai V3 — Test Data Seed ===\n");

  // ------------------------------------------------------------------
  // 1. Upload marking guides to storage
  // ------------------------------------------------------------------
  console.log("Uploading marking guides...");
  const englishGuidePath = await uploadFile(
    "marking-guides",
    "test/tmc-english-mark-scheme.pdf",
    ENGLISH_MARKING_GUIDE
  );
  const mathsGuidePath = await uploadFile(
    "marking-guides",
    "test/q35-maths-marking-guide.pdf",
    MATHS_MARKING_GUIDE
  );

  // ------------------------------------------------------------------
  // 2. Upload submissions to storage
  // ------------------------------------------------------------------
  console.log("\nUploading submissions...");
  const englishSubPath = await uploadFile(
    "submissions",
    "test/tmc-english-student-response.pdf",
    ENGLISH_SUBMISSION
  );
  const mathsSubPath = await uploadFile(
    "submissions",
    "test/q35-7students-merged.pdf",
    MATHS_SUBMISSIONS
  );

  // ------------------------------------------------------------------
  // 3. Create English assessment
  // ------------------------------------------------------------------
  console.log("\nCreating English assessment (TMC Full Mock)...");

  const { data: englishAssessment, error: eaErr } = await supabase
    .from("assessments")
    .insert({
      title: "TMC Full Mock — English",
      assessment_type: "exam_style",
      marking_guide_file_path: englishGuidePath,
      marking_status: "NOT_STARTED",
      status: "READY",
      assessment_json_ai: {
        questions: [
          {
            question_number: "1",
            question_text: "Read the extract from the mark scheme and answer all questions.",
            question_category: "subjective",
            question_subtype: "extended_response",
            marks: 20,
            criteria: { description: "See marking guide PDF for full criteria" },
          },
        ],
      },
    })
    .select("id")
    .single();

  if (eaErr || !englishAssessment) {
    throw new Error(`Failed to create English assessment: ${eaErr?.message}`);
  }
  console.log(`  ✓ Assessment created: ${englishAssessment.id}`);

  // Create question records
  const { error: eqErr } = await supabase.from("questions").insert([
    {
      assessment_id: englishAssessment.id,
      question_number: "1",
      question_text: "Read the extract from the mark scheme and answer all questions.",
      question_category: "subjective",
      question_subtype: "extended_response",
      marks: 20,
    },
  ]);
  if (eqErr) console.warn(`  ⚠ Question insert warning: ${eqErr.message}`);

  // Create submission
  const { data: englishSub, error: esErr } = await supabase
    .from("submissions")
    .insert({
      assessment_id: englishAssessment.id,
      student_name: "Test Student (English)",
      file_path: englishSubPath,
      status: "UNPROCESSED",
    })
    .select("id")
    .single();

  if (esErr || !englishSub) {
    throw new Error(`Failed to create English submission: ${esErr?.message}`);
  }
  console.log(`  ✓ Submission created: ${englishSub.id}`);

  // ------------------------------------------------------------------
  // 4. Create Maths assessment (Q35, 6 marks)
  // ------------------------------------------------------------------
  console.log("\nCreating Maths assessment (Q35 — 6 marks)...");

  const { data: mathsAssessment, error: maErr } = await supabase
    .from("assessments")
    .insert({
      title: "Success Academies — Maths Q35 (6 marks)",
      assessment_type: "exam_style",
      marking_guide_file_path: mathsGuidePath,
      marking_status: "NOT_STARTED",
      status: "READY",
      assessment_json_ai: {
        questions: [
          {
            question_number: "35",
            question_text: "Question 35",
            question_category: "objective",
            question_subtype: "calculation",
            marks: 6,
            criteria: { description: "See marking guide PDF for full criteria" },
          },
        ],
      },
    })
    .select("id")
    .single();

  if (maErr || !mathsAssessment) {
    throw new Error(`Failed to create Maths assessment: ${maErr?.message}`);
  }
  console.log(`  ✓ Assessment created: ${mathsAssessment.id}`);

  // Create question record
  const { error: mqErr } = await supabase.from("questions").insert([
    {
      assessment_id: mathsAssessment.id,
      question_number: "35",
      question_text: "Question 35",
      question_category: "objective",
      question_subtype: "calculation",
      marks: 6,
    },
  ]);
  if (mqErr) console.warn(`  ⚠ Question insert warning: ${mqErr.message}`);

  // Create 7 submissions (all from the merged PDF — in production each
  // student would have their own PDF, but for testing we reuse the same file)
  console.log("\n  Creating 7 Maths submissions...");
  const studentNames = [
    "Student 1", "Student 2", "Student 3", "Student 4",
    "Student 5", "Student 6", "Student 7",
  ];

  const mathsSubmissionIds: string[] = [];
  for (const name of studentNames) {
    const { data: sub, error: subErr } = await supabase
      .from("submissions")
      .insert({
        assessment_id: mathsAssessment.id,
        student_name: name,
        file_path: mathsSubPath,
        status: "UNPROCESSED",
      })
      .select("id")
      .single();

    if (subErr || !sub) {
      console.error(`  ✗ Failed to create submission for ${name}: ${subErr?.message}`);
      continue;
    }
    mathsSubmissionIds.push(sub.id);
    console.log(`    ✓ ${name}: ${sub.id}`);
  }

  // ------------------------------------------------------------------
  // Summary
  // ------------------------------------------------------------------
  console.log("\n=== Seed Complete ===\n");
  console.log("English assessment:", englishAssessment.id);
  console.log("  Submission:", englishSub.id);
  console.log("\nMaths assessment:", mathsAssessment.id);
  console.log("  Submissions:", mathsSubmissionIds.join(", "));

  console.log("\n--- Test commands ---\n");
  console.log("Single submission (English):");
  console.log(`  curl -X POST http://localhost:3000/api/trigger-mark \\`);
  console.log(`    -H "Content-Type: application/json" \\`);
  console.log(`    -H "x-api-key: YOUR_INTERNAL_API_KEY" \\`);
  console.log(`    -d '{"submissionId": "${englishSub.id}"}'`);
  console.log("\nBatch (Maths — 7 students):");
  console.log(`  curl -X POST http://localhost:3000/api/trigger-batch \\`);
  console.log(`    -H "Content-Type: application/json" \\`);
  console.log(`    -H "x-api-key: YOUR_INTERNAL_API_KEY" \\`);
  console.log(`    -d '{"assessmentId": "${mathsAssessment.id}"}'`);
}

main().catch((err) => {
  console.error("\n✗ Seed failed:", err);
  process.exit(1);
});
