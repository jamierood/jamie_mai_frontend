import { loadAssessmentDetail } from "@/lib/supabase/queries";
import type { AssessmentJsonAi } from "@/types/database";
import SubmissionUpload from "@/components/features/SubmissionUpload";
import AutoRefresh from "@/components/features/AutoRefresh";
import AssessmentActions from "./actions";

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    READY: "bg-green-100 text-green-800",
    COMPLETE: "bg-green-100 text-green-800",
    MARKED: "bg-green-100 text-green-800",
    REVIEW: "bg-amber-100 text-amber-800",
    IN_PROGRESS: "bg-amber-100 text-amber-800",
    PROCESSING: "bg-blue-100 text-blue-800",
    FAILED: "bg-red-100 text-red-800",
    PARTIAL_COMPLETE: "bg-orange-100 text-orange-800",
    UNPROCESSED: "bg-gray-100 text-gray-600",
    DRAFT: "bg-gray-100 text-gray-600",
    NOT_STARTED: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-block px-2.5 py-1 text-xs font-medium rounded-full ${colors[status] ?? "bg-gray-100 text-gray-600"}`}
    >
      {status}
    </span>
  );
}

function StatusGuidance({
  status,
  hasSubmissions,
  hasUnprocessed,
  hasMarkingInProgress,
}: {
  status: string;
  hasSubmissions: boolean;
  hasUnprocessed: boolean;
  hasMarkingInProgress: boolean;
}) {
  if (status === "PROCESSING") {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-start gap-4">
        <div className="shrink-0 mt-0.5">
          <svg className="w-5 h-5 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium text-blue-800">Extracting questions from your marking guide</p>
          <p className="text-sm text-blue-600 mt-1">
            This typically takes 1–5 minutes. The page will auto-refresh when complete.
          </p>
        </div>
      </div>
    );
  }

  if (status === "REVIEW") {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex items-start gap-4">
        <div className="shrink-0 mt-0.5 text-amber-500">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium text-amber-800">Questions extracted — please review</p>
          <p className="text-sm text-amber-700 mt-1">
            Check the extracted questions below. Low confidence items are highlighted in yellow.
            When you&apos;re satisfied, click <strong>Confirm Questions</strong> to proceed.
          </p>
        </div>
      </div>
    );
  }

  if (status === "READY") {
    if (hasMarkingInProgress) {
      return (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-start gap-4">
          <div className="shrink-0 mt-0.5">
            <svg className="w-5 h-5 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-blue-800">Marking in progress</p>
            <p className="text-sm text-blue-600 mt-1">
              Results will appear in the submissions table below as each one completes. The page auto-refreshes every few seconds.
            </p>
          </div>
        </div>
      );
    }

    if (hasUnprocessed) {
      return (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 flex items-start gap-4">
          <div className="shrink-0 mt-0.5 text-blue-500">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-blue-800">Submissions ready to mark</p>
            <p className="text-sm text-blue-600 mt-1">
              Click <strong>Mark All Submissions</strong> above to start AI marking. You can also upload more submissions first.
            </p>
          </div>
        </div>
      );
    }

    if (!hasSubmissions) {
      return (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 flex items-start gap-4">
          <div className="shrink-0 mt-0.5 text-green-500">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-green-800">Assessment ready</p>
            <p className="text-sm text-green-700 mt-1">
              Upload student submission PDFs below to begin marking.
            </p>
          </div>
        </div>
      );
    }

    return null;
  }

  if (status === "FAILED") {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-start gap-4">
        <div className="shrink-0 mt-0.5 text-red-500">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium text-red-800">Processing failed</p>
          <p className="text-sm text-red-600 mt-1">
            Something went wrong extracting questions. Click <strong>Retry Processing</strong> above to try again.
          </p>
        </div>
      </div>
    );
  }

  return null;
}

export default async function AssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { assessment, questions, submissions } = await loadAssessmentDetail(id);

  const jsonAi = assessment.assessment_json_ai as AssessmentJsonAi | null;
  const totalMarks =
    jsonAi?.questions?.reduce((sum, q) => sum + (q.marks ?? 0), 0) ?? 0;

  // Build a confidence lookup from assessment_json_ai
  const confidenceMap = new Map<string, number>();
  for (const q of jsonAi?.questions ?? []) {
    if (typeof q.confidence === "number") {
      confidenceMap.set(q.question_number, q.confidence);
    }
  }

  const hasUnprocessed = submissions.some(
    (s) => s.status === "UNPROCESSED" || s.status === "FAILED"
  );
  const hasMarkingInProgress = submissions.some(
    (s) => s.status === "PROCESSING" || s.status === "QUEUED"
  );
  const needsAutoRefresh =
    assessment.status === "PROCESSING" || hasMarkingInProgress;

  return (
    <div className="space-y-6">
      <AutoRefresh active={needsAutoRefresh} />

      {/* Assessment Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <h1 className="text-2xl font-bold text-gray-900">
                {assessment.title}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <StatusBadge status={assessment.status} />
              <StatusBadge status={assessment.marking_status} />
              <span className="text-sm text-gray-500">
                {assessment.assessment_type ?? "exam_style"}
              </span>
              <span className="text-sm text-gray-500">
                {totalMarks} marks
              </span>
              <span className="text-sm text-gray-500">
                {questions.length} questions
              </span>
            </div>
            {jsonAi?.extraction_notes ? (
              <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg mt-2">
                {String(jsonAi.extraction_notes)}
              </p>
            ) : null}
          </div>

          {/* Action Bar */}
          <AssessmentActions
            assessmentId={id}
            status={assessment.status}
            markingStatus={assessment.marking_status}
            hasUnprocessed={hasUnprocessed}
          />
        </div>
      </div>

      {/* Status Guidance Banner */}
      <StatusGuidance
        status={assessment.status}
        hasSubmissions={submissions.length > 0}
        hasUnprocessed={hasUnprocessed}
        hasMarkingInProgress={hasMarkingInProgress}
      />

      {/* Questions Table */}
      {questions.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">
            Questions ({questions.length})
          </h2>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    #
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subtype
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Marks
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Confidence
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {questions.map((q) => {
                  const confidence = confidenceMap.get(q.question_number);
                  const isLowConfidence =
                    confidence !== undefined && confidence < 0.7;

                  return (
                    <tr
                      key={q.id}
                      className={
                        isLowConfidence ? "bg-amber-50" : "hover:bg-gray-50"
                      }
                    >
                      <td className="px-5 py-3.5 text-sm font-mono font-medium text-gray-900">
                        {q.question_number}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">
                        {q.question_category}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-600">
                        {q.question_subtype}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-right font-medium">
                        {q.marks}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-right">
                        {confidence !== undefined ? (
                          <span
                            className={
                              isLowConfidence
                                ? "text-amber-700 font-medium"
                                : "text-green-600"
                            }
                          >
                            {(confidence * 100).toFixed(0)}%
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload Submissions (when READY) */}
      {assessment.status === "READY" && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Upload Submissions</h2>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <SubmissionUpload assessmentId={id} />
          </div>
        </div>
      )}

      {/* Submissions Table */}
      {submissions.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">
            Submissions ({submissions.length})
          </h2>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Mark
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    %
                  </th>
                  <th className="px-5 py-3.5 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Flagged
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3.5">
                      <a
                        href={`/submissions/${sub.id}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {sub.student_name ?? "Unknown"}
                      </a>
                    </td>
                    <td className="px-5 py-3.5">
                      {sub.status === "PROCESSING" || sub.status === "QUEUED" ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                          <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Marking...
                        </span>
                      ) : (
                        <StatusBadge status={sub.status} />
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-right font-medium">
                      {sub.summary
                        ? `${sub.summary.total_mark_awarded}/${sub.summary.total_mark_available}`
                        : "-"}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-right font-medium">
                      {sub.summary ? `${sub.summary.percentage}%` : "-"}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-right">
                      {sub.summary?.questions_flagged ?? "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
