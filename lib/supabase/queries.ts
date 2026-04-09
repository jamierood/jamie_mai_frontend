import { getServiceClient } from "./server";
import type {
  Assessment,
  AssessmentJsonAi,
  MarkingJobInsert,
  SubmissionMarkInsert,
  SubmissionMarkingSummaryInsert,
} from "@/types/database";

// ---------------------------------------------------------------------------
// Submission + Assessment loading
// ---------------------------------------------------------------------------

export async function loadSubmissionWithAssessment(submissionId: string) {
  const supabase = getServiceClient();

  const { data: submission, error: subErr } = await supabase
    .from("submissions")
    .select("*")
    .eq("id", submissionId)
    .single();

  if (subErr || !submission) {
    throw new Error(`Submission not found: ${submissionId}`);
  }

  const { data: assessment, error: assErr } = await supabase
    .from("assessments")
    .select("*")
    .eq("id", submission.assessment_id)
    .single();

  if (assErr || !assessment) {
    throw new Error(`Assessment not found for submission: ${submissionId}`);
  }

  const { data: questions, error: qErr } = await supabase
    .from("questions")
    .select("*")
    .eq("assessment_id", assessment.id)
    .order("question_number");

  if (qErr) {
    throw new Error(`Failed to load questions: ${qErr.message}`);
  }

  // Load teacher's feedback structure prompt
  let feedbackStructurePrompt: string | null = null;
  if (assessment.user_id) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("feedback_structure_prompt")
      .eq("id", assessment.user_id)
      .single();
    feedbackStructurePrompt = profile?.feedback_structure_prompt ?? null;
  }

  return { submission, assessment, questions: questions ?? [], feedbackStructurePrompt };
}

// ---------------------------------------------------------------------------
// Strategy config
// ---------------------------------------------------------------------------

export async function loadActiveStrategyConfig() {
  const supabase = getServiceClient();

  const { data, error } = await supabase
    .from("active_strategy_config")
    .select(`
      routing_key,
      strategy_id,
      priority,
      routing_rule,
      is_fallback,
      marking_strategies (
        id, name, description, routing_key, prompt_template,
        response_schema, model_id, thinking_budget, calibration
      )
    `)
    .order("priority", { ascending: true });

  if (error) {
    throw new Error(`Failed to load strategy config: ${error.message}`);
  }

  return data ?? [];
}

// ---------------------------------------------------------------------------
// Marking jobs
// ---------------------------------------------------------------------------

export async function hasActiveMarkingJob(submissionId: string): Promise<boolean> {
  const supabase = getServiceClient();

  const { data } = await supabase
    .from("marking_jobs")
    .select("id")
    .eq("submission_id", submissionId)
    .in("status", ["QUEUED", "PROCESSING"])
    .limit(1);

  return (data?.length ?? 0) > 0;
}

export async function createMarkingJob(
  job: MarkingJobInsert
): Promise<string> {
  const supabase = getServiceClient();

  const { data, error } = await supabase
    .from("marking_jobs")
    .insert(job)
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(`Failed to create marking job: ${error?.message}`);
  }

  return data.id;
}

export async function updateMarkingJob(
  jobId: string,
  updates: Record<string, unknown>
) {
  const supabase = getServiceClient();

  const { error } = await supabase
    .from("marking_jobs")
    .update(updates)
    .eq("id", jobId);

  if (error) {
    throw new Error(`Failed to update marking job: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// Submission status
// ---------------------------------------------------------------------------

export async function updateSubmissionStatus(
  submissionId: string,
  status: string,
  progress: number,
  extra?: Record<string, unknown>
) {
  const supabase = getServiceClient();

  const { error } = await supabase
    .from("submissions")
    .update({ status, progress, updated_at: new Date().toISOString(), ...extra })
    .eq("id", submissionId);

  if (error) {
    throw new Error(`Failed to update submission status: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// Gemini file URI caching
// ---------------------------------------------------------------------------

export async function getSubmissionGeminiUri(submissionId: string) {
  const supabase = getServiceClient();

  const { data } = await supabase
    .from("submissions")
    .select("gemini_file_uri, gemini_file_uploaded_at")
    .eq("id", submissionId)
    .single();

  return data;
}

export async function setSubmissionGeminiUri(
  submissionId: string,
  uri: string,
  uploadedAt: Date
) {
  const supabase = getServiceClient();

  const { error } = await supabase
    .from("submissions")
    .update({
      gemini_file_uri: uri,
      gemini_file_uploaded_at: uploadedAt.toISOString(),
    })
    .eq("id", submissionId);

  if (error) {
    throw new Error(`Failed to set Gemini URI: ${error.message}`);
  }
}

export async function getAssessmentGeminiMarkingGuideUri(assessmentId: string) {
  const supabase = getServiceClient();

  const { data } = await supabase
    .from("assessments")
    .select("gemini_marking_guide_uri, gemini_marking_guide_uploaded_at")
    .eq("id", assessmentId)
    .single();

  return data;
}

export async function setAssessmentGeminiMarkingGuideUri(
  assessmentId: string,
  uri: string,
  uploadedAt: Date
) {
  const supabase = getServiceClient();

  const { error } = await supabase
    .from("assessments")
    .update({
      gemini_marking_guide_uri: uri,
      gemini_marking_guide_uploaded_at: uploadedAt.toISOString(),
    })
    .eq("id", assessmentId);

  if (error) {
    throw new Error(`Failed to set marking guide URI: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// Submission file download (from Supabase Storage)
// ---------------------------------------------------------------------------

export async function downloadSubmissionFile(
  filePath: string
): Promise<ArrayBuffer> {
  const supabase = getServiceClient();

  const { data, error } = await supabase.storage
    .from("submissions")
    .download(filePath);

  if (error || !data) {
    throw new Error(`Failed to download file: ${error?.message}`);
  }

  return data.arrayBuffer();
}

export async function downloadMarkingGuideFile(
  filePath: string
): Promise<ArrayBuffer> {
  const supabase = getServiceClient();

  const { data, error } = await supabase.storage
    .from("marking-guides")
    .download(filePath);

  if (error || !data) {
    throw new Error(`Failed to download marking guide: ${error?.message}`);
  }

  return data.arrayBuffer();
}

// ---------------------------------------------------------------------------
// Mark record writes
// ---------------------------------------------------------------------------

export async function upsertSubmissionMarks(marks: SubmissionMarkInsert[]) {
  const supabase = getServiceClient();

  const { error } = await supabase
    .from("submission_marks")
    .upsert(marks, {
      onConflict: "submission_id,marking_job_id,question_number",
    });

  if (error) {
    throw new Error(`Failed to upsert marks: ${error.message}`);
  }
}

export async function upsertSubmissionMarkingSummary(
  summary: SubmissionMarkingSummaryInsert
) {
  const supabase = getServiceClient();

  const { error } = await supabase
    .from("submission_marking_summary")
    .upsert(summary, {
      onConflict: "submission_id,marking_job_id",
    });

  if (error) {
    throw new Error(`Failed to upsert marking summary: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// Batch operations
// ---------------------------------------------------------------------------

export async function loadUnprocessedSubmissions(assessmentId: string) {
  const supabase = getServiceClient();

  const { data, error } = await supabase
    .from("submissions")
    .select("id, status")
    .eq("assessment_id", assessmentId)
    .in("status", ["UNPROCESSED", "FAILED"]);

  if (error) {
    throw new Error(`Failed to load submissions: ${error.message}`);
  }

  return data ?? [];
}

export async function updateAssessmentMarkingStatus(
  assessmentId: string,
  status: string,
  extra?: Record<string, unknown>
) {
  const supabase = getServiceClient();

  const { error } = await supabase
    .from("assessments")
    .update({ marking_status: status, ...extra })
    .eq("id", assessmentId);

  if (error) {
    throw new Error(`Failed to update assessment marking status: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// Marking job status lookup
// ---------------------------------------------------------------------------

export async function getMarkingJob(jobId: string) {
  const supabase = getServiceClient();

  const { data, error } = await supabase
    .from("marking_jobs")
    .select("*")
    .eq("id", jobId)
    .single();

  if (error) {
    throw new Error(`Failed to load marking job: ${error?.message}`);
  }

  return data;
}

// ---------------------------------------------------------------------------
// Assessment processing queries
// ---------------------------------------------------------------------------

export async function loadAssessment(assessmentId: string): Promise<Assessment> {
  const supabase = getServiceClient();

  const { data, error } = await supabase
    .from("assessments")
    .select("*")
    .eq("id", assessmentId)
    .single();

  if (error || !data) {
    throw new Error(`Assessment not found: ${assessmentId}`);
  }

  return data as Assessment;
}

export async function updateAssessmentJsonAi(
  assessmentId: string,
  jsonAi: AssessmentJsonAi,
  assessmentType?: "exam_style" | "essay"
) {
  const supabase = getServiceClient();

  const updates: Record<string, unknown> = {
    assessment_json_ai: jsonAi,
    updated_at: new Date().toISOString(),
  };

  if (assessmentType) {
    updates.assessment_type = assessmentType;
  }

  const { error } = await supabase
    .from("assessments")
    .update(updates)
    .eq("id", assessmentId);

  if (error) {
    throw new Error(`Failed to update assessment_json_ai: ${error.message}`);
  }
}

export async function replaceAssessmentQuestions(
  assessmentId: string,
  questions: Array<{
    question_number: string;
    question_text: string;
    question_category: string;
    question_subtype: string;
    question_type?: string;
    marks: number;
    criteria: unknown;
  }>
) {
  const supabase = getServiceClient();

  // Delete existing questions for this assessment
  const { error: delErr } = await supabase
    .from("questions")
    .delete()
    .eq("assessment_id", assessmentId);

  if (delErr) {
    throw new Error(`Failed to delete existing questions: ${delErr.message}`);
  }

  // Insert the new set
  if (questions.length > 0) {
    const { error: insErr } = await supabase
      .from("questions")
      .insert(
        questions.map((q) => ({
          assessment_id: assessmentId,
          question_number: q.question_number,
          question_text: q.question_text,
          question_category: q.question_category,
          question_subtype: q.question_subtype,
          question_type: q.question_type ?? null,
          marks: q.marks,
          criteria: q.criteria,
        }))
      );

    if (insErr) {
      throw new Error(`Failed to insert questions: ${insErr.message}`);
    }
  }
}

export async function updateAssessmentStatus(
  assessmentId: string,
  status: string,
  extra?: Record<string, unknown>
) {
  const supabase = getServiceClient();

  const { error } = await supabase
    .from("assessments")
    .update({ status, updated_at: new Date().toISOString(), ...extra })
    .eq("id", assessmentId);

  if (error) {
    throw new Error(`Failed to update assessment status: ${error.message}`);
  }
}

// ---------------------------------------------------------------------------
// Dashboard queries (read-only)
// ---------------------------------------------------------------------------

export async function listAssessments() {
  const supabase = getServiceClient();

  const { data: assessments, error } = await supabase
    .from("assessments")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to list assessments: ${error.message}`);
  }

  // Get submission counts per assessment
  const ids = (assessments ?? []).map((a: Assessment) => a.id);
  const { data: submissions } = await supabase
    .from("submissions")
    .select("id, assessment_id, status")
    .in("assessment_id", ids.length > 0 ? ids : ["__none__"]);

  const countMap = new Map<string, { total: number; marked: number }>();
  for (const sub of submissions ?? []) {
    const entry = countMap.get(sub.assessment_id) ?? { total: 0, marked: 0 };
    entry.total++;
    if (sub.status === "MARKED") entry.marked++;
    countMap.set(sub.assessment_id, entry);
  }

  return (assessments ?? []).map((a: Assessment) => ({
    ...a,
    submission_count: countMap.get(a.id)?.total ?? 0,
    marked_count: countMap.get(a.id)?.marked ?? 0,
  }));
}

export async function loadAssessmentDetail(assessmentId: string) {
  const supabase = getServiceClient();

  const { data: assessment, error: assErr } = await supabase
    .from("assessments")
    .select("*")
    .eq("id", assessmentId)
    .single();

  if (assErr || !assessment) {
    throw new Error(`Assessment not found: ${assessmentId}`);
  }

  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("assessment_id", assessmentId)
    .order("question_number");

  const { data: submissions } = await supabase
    .from("submissions")
    .select("*")
    .eq("assessment_id", assessmentId)
    .order("student_name");

  // Get summaries for submissions
  const subIds = (submissions ?? []).map((s: { id: string }) => s.id);
  const { data: summaries } = await supabase
    .from("submission_marking_summary")
    .select("*")
    .in("submission_id", subIds.length > 0 ? subIds : ["__none__"]);

  // Build a map of latest summary per submission
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const summaryMap = new Map<string, any>();
  for (const s of summaries ?? []) {
    const existing = summaryMap.get(s.submission_id);
    if (!existing || s.created_at > existing.created_at) {
      summaryMap.set(s.submission_id, s);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const submissionsWithSummary = (submissions ?? []).map((sub: any) => ({
    ...sub,
    summary: summaryMap.get(sub.id) ?? null,
  }));

  return {
    assessment: assessment as Assessment,
    questions: questions ?? [],
    submissions: submissionsWithSummary,
  };
}

export async function loadSubmissionDetail(submissionId: string) {
  const supabase = getServiceClient();

  const { data: submission, error: subErr } = await supabase
    .from("submissions")
    .select("*")
    .eq("id", submissionId)
    .single();

  if (subErr || !submission) {
    throw new Error(`Submission not found: ${submissionId}`);
  }

  const { data: assessment } = await supabase
    .from("assessments")
    .select("*")
    .eq("id", submission.assessment_id)
    .single();

  // Get the latest marking job for this submission
  const { data: jobs } = await supabase
    .from("marking_jobs")
    .select("id")
    .eq("submission_id", submissionId)
    .eq("status", "COMPLETE")
    .order("completed_at", { ascending: false })
    .limit(1);

  const latestJobId = jobs?.[0]?.id;

  let marks: unknown[] = [];
  let summary = null;

  if (latestJobId) {
    const { data: markData } = await supabase
      .from("submission_marks")
      .select("*")
      .eq("submission_id", submissionId)
      .eq("marking_job_id", latestJobId)
      .order("question_number");

    marks = markData ?? [];

    const { data: summaryData } = await supabase
      .from("submission_marking_summary")
      .select("*")
      .eq("submission_id", submissionId)
      .eq("marking_job_id", latestJobId)
      .single();

    summary = summaryData;
  }

  return {
    submission,
    assessment: assessment as Assessment,
    marks,
    summary,
  };
}
