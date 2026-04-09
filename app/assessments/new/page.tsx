"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import FileUploadZone from "@/components/features/FileUploadZone";

export default function NewAssessmentPage() {
  const [title, setTitle] = useState("");
  const [filePath, setFilePath] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleCreate = async () => {
    if (!title.trim() || !filePath) return;

    setCreating(true);
    setError(null);

    try {
      const response = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          markingGuideFilePath: filePath,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create assessment");
      }

      router.push(`/assessments/${data.assessmentId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setCreating(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold mb-8">New Assessment</h1>

      <div className="space-y-6">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assessment Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. AQA Chemistry 8462/1F - June 2024"
            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={creating}
          />
        </div>

        {/* Marking Guide Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Marking Guide PDF
          </label>
          {filePath ? (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
              <svg className="w-5 h-5 text-green-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-sm text-green-800 font-medium truncate">
                {fileName}
              </span>
              <button
                onClick={() => { setFilePath(null); setFileName(null); }}
                className="ml-auto text-sm text-green-600 hover:text-green-800"
                disabled={creating}
              >
                Change
              </button>
            </div>
          ) : (
            <FileUploadZone
              bucket="marking-guides"
              storagePath="uploads"
              accept=".pdf"
              label="Drop marking guide PDF here or click to select"
              onUploadComplete={(path, name) => {
                setFilePath(path);
                setFileName(name);
              }}
            />
          )}
        </div>

        {/* Submit */}
        <div className="pt-4">
          <button
            onClick={handleCreate}
            disabled={!title.trim() || !filePath || creating}
            className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {creating
              ? "Creating & processing..."
              : "Create Assessment & Extract Questions"}
          </button>
          {error && (
            <p className="mt-3 text-sm text-red-600">{error}</p>
          )}
          <p className="mt-3 text-xs text-gray-500">
            This will upload the marking guide, create the assessment, and automatically extract questions using AI. Processing typically takes 1-5 minutes.
          </p>
        </div>
      </div>
    </div>
  );
}
