import { listAssessments } from "@/lib/supabase/queries";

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

export default async function AssessmentsPage() {
  const assessments = await listAssessments();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Assessments</h1>
        <a
          href="/assessments/new"
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          New Assessment
        </a>
      </div>

      {assessments.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-gray-500 mb-4">No assessments yet.</p>
          <a
            href="/assessments/new"
            className="inline-block px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            Create your first assessment
          </a>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Marking
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Submissions
                </th>
                <th className="px-5 py-3.5 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Marked
                </th>
                <th className="px-5 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {assessments.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">
                    <a
                      href={`/assessments/${a.id}`}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      {a.title}
                    </a>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-600">
                    {a.assessment_type ?? "-"}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={a.marking_status} />
                  </td>
                  <td className="px-5 py-4 text-sm text-right text-gray-600">
                    {a.submission_count}
                  </td>
                  <td className="px-5 py-4 text-sm text-right text-gray-600">
                    {a.marked_count}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500">
                    {new Date(a.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
