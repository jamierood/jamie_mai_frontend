import { loadSubmissionDetail } from "@/lib/supabase/queries";
import type { SubmissionMark } from "@/types/database";

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    MARKED: "bg-green-100 text-green-800",
    COMPLETE: "bg-green-100 text-green-800",
    PROCESSING: "bg-blue-100 text-blue-800",
    FAILED: "bg-red-100 text-red-800",
    UNPROCESSED: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-block px-2.5 py-1 text-xs font-medium rounded-full ${colors[status] ?? "bg-gray-100 text-gray-600"}`}
    >
      {status}
    </span>
  );
}

function FlagBadge({ flag }: { flag: string }) {
  return (
    <span className="inline-block px-2 py-0.5 text-xs font-medium rounded bg-red-100 text-red-700">
      {flag}
    </span>
  );
}

function MarkRing({
  awarded,
  total,
}: {
  awarded: number;
  total: number;
}) {
  const percentage = total > 0 ? Math.round((awarded / total) * 100) : 0;
  const color =
    percentage >= 70
      ? "text-green-600"
      : percentage >= 40
        ? "text-amber-600"
        : "text-red-600";

  return (
    <div className="flex flex-col items-center">
      <span className={`text-2xl font-bold ${color}`}>
        {awarded}/{total}
      </span>
      <span className={`text-xs ${color}`}>{percentage}%</span>
    </div>
  );
}

export default async function SubmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { submission, assessment, marks, summary } =
    await loadSubmissionDetail(id);

  const typedMarks = marks as SubmissionMark[];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-6">
        <a
          href="/assessments"
          className="font-semibold text-gray-900 hover:text-gray-700"
        >
          Marking.ai - Internal Dashboard
        </a>
        <span className="text-gray-400">/</span>
        <a
          href={`/assessments/${assessment.id}`}
          className="text-blue-600 hover:underline text-sm"
        >
          {assessment.title}
        </a>
        <span className="text-gray-400">/</span>
        <span className="text-sm text-gray-600">
          {submission.student_name ?? "Unknown Student"}
        </span>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* Summary Card */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">
                  {submission.student_name ?? "Unknown Student"}
                </h1>
                <StatusBadge status={submission.status} />
              </div>
              <p className="text-sm text-gray-500">{assessment.title}</p>
            </div>

            {summary && (
              <div className="flex items-center gap-8 text-center">
                <div>
                  <div className="text-3xl font-bold text-gray-900">
                    {summary.total_mark_awarded}
                    <span className="text-lg text-gray-400">
                      /{summary.total_mark_available}
                    </span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Total Mark</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-900">
                    {summary.percentage}%
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Percentage</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-900">
                    {summary.questions_flagged}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Flagged</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Per-Question Cards */}
        {typedMarks.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-gray-500">No marks recorded yet.</p>
            {submission.status === "UNPROCESSED" && (
              <p className="text-sm text-gray-400 mt-2">
                This submission has not been marked. Go back to the assessment
                and click "Mark All Submissions".
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Questions ({typedMarks.length})
            </h2>

            {typedMarks.map((mark) => (
              <div
                key={mark.id}
                className={`bg-white rounded-xl border ${
                  mark.requires_review
                    ? "border-amber-300 bg-amber-50/30"
                    : "border-gray-200"
                } overflow-hidden`}
              >
                {/* Card Header */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50/50">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono font-semibold text-gray-900">
                      Q{mark.question_number}
                    </span>
                    {mark.flags.length > 0 && (
                      <div className="flex gap-1">
                        {mark.flags.map((f) => (
                          <FlagBadge key={f} flag={f} />
                        ))}
                      </div>
                    )}
                    {mark.requires_review && (
                      <span className="text-xs text-amber-700 font-medium">
                        Needs review
                      </span>
                    )}
                  </div>
                  <MarkRing
                    awarded={mark.mark_awarded ?? 0}
                    total={mark.mark_total ?? 0}
                  />
                </div>

                {/* Card Body */}
                <div className="px-5 py-4 space-y-4">
                  {/* Student Answer */}
                  {mark.student_answer && (
                    <div>
                      <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
                        Student Answer
                      </h4>
                      <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap bg-gray-50 rounded-lg p-3">
                        {mark.student_answer}
                      </p>
                    </div>
                  )}

                  {/* Mark Breakdown */}
                  {mark.mark_breakdown && (
                    <div>
                      <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
                        Breakdown
                      </h4>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {mark.mark_breakdown}
                      </p>
                    </div>
                  )}

                  {/* Feedback */}
                  {mark.student_feedback && (
                    <div>
                      <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
                        Feedback
                      </h4>
                      <p className="text-sm text-gray-700 leading-relaxed bg-blue-50 rounded-lg p-3">
                        {mark.student_feedback}
                      </p>
                    </div>
                  )}

                  {/* Thinking (collapsible) */}
                  {mark.thinking_summary && (
                    <details className="group">
                      <summary className="cursor-pointer text-xs text-gray-500 hover:text-gray-700 font-medium">
                        View AI thinking
                      </summary>
                      <pre className="mt-2 text-xs text-gray-600 whitespace-pre-wrap max-h-48 overflow-y-auto bg-gray-50 p-3 rounded-lg border border-gray-100">
                        {mark.thinking_summary}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
