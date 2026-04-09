"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";

interface SubmissionUploadProps {
  assessmentId: string;
}

interface PendingFile {
  file: File;
  studentName: string;
}

export default function SubmissionUpload({ assessmentId }: SubmissionUploadProps) {
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const addFiles = useCallback((files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const newPending = fileArray.map((file, i) => ({
      file,
      studentName: `Student ${pendingFiles.length + i + 1}`,
    }));
    setPendingFiles((prev) => [...prev, ...newPending]);
    setError(null);
  }, [pendingFiles.length]);

  const removeFile = (index: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const updateName = (index: number, name: string) => {
    setPendingFiles((prev) =>
      prev.map((p, i) => (i === index ? { ...p, studentName: name } : p))
    );
  };

  const handleSubmit = async () => {
    if (pendingFiles.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      const uploadedSubmissions: Array<{ studentName: string; filePath: string }> = [];

      for (let i = 0; i < pendingFiles.length; i++) {
        const { file, studentName } = pendingFiles[i];
        setProgress(`Uploading ${i + 1} of ${pendingFiles.length}: ${file.name}`);

        // Step 1: Get signed upload URL
        const signResponse = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bucket: "submissions",
            storagePath: `uploads/${assessmentId}`,
            fileName: file.name,
            contentType: file.type || "application/pdf",
          }),
        });

        if (!signResponse.ok) {
          const signData = await signResponse.json();
          throw new Error(`Upload failed for ${file.name}: ${signData.error}`);
        }

        const { signedUrl, filePath } = await signResponse.json();

        // Step 2: Upload directly to Supabase Storage
        const uploadResponse = await fetch(signedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type || "application/pdf" },
          body: file,
        });

        if (!uploadResponse.ok) {
          throw new Error(`Upload failed for ${file.name}: ${uploadResponse.statusText}`);
        }
        uploadedSubmissions.push({ studentName, filePath });
      }

      // Create submission records
      setProgress("Creating submission records...");
      const response = await fetch(`/api/assessments/${assessmentId}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissions: uploadedSubmissions }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to create submissions");
      }

      setProgress(`${uploadedSubmissions.length} submission(s) uploaded`);
      setPendingFiles([]);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); addFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`
          border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
          ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"}
          ${uploading ? "pointer-events-none opacity-60" : ""}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && addFiles(e.target.files)}
        />
        <p className="text-sm text-gray-500">
          Drop student submission PDFs here or click to select
        </p>
      </div>

      {/* Pending files list */}
      {pendingFiles.length > 0 && (
        <div className="space-y-2">
          {pendingFiles.map((pf, i) => (
            <div
              key={i}
              className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg p-3"
            >
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-500 truncate">{pf.file.name}</p>
                <input
                  type="text"
                  value={pf.studentName}
                  onChange={(e) => updateName(i, e.target.value)}
                  className="mt-1 w-full text-sm border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="Student name"
                  disabled={uploading}
                />
              </div>
              <button
                onClick={() => removeFile(i)}
                disabled={uploading}
                className="text-gray-400 hover:text-red-500 text-sm px-2"
              >
                Remove
              </button>
            </div>
          ))}

          <div className="flex items-center gap-3">
            <button
              onClick={handleSubmit}
              disabled={uploading}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? progress : `Upload ${pendingFiles.length} Submission${pendingFiles.length > 1 ? "s" : ""}`}
            </button>
            {!uploading && (
              <button
                onClick={() => setPendingFiles([])}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
      )}

      {/* Upload progress indicator */}
      {uploading && (
        <div className="flex items-center gap-3">
          <div className="w-32 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full animate-pulse w-3/4" />
          </div>
          <span className="text-sm text-blue-600">{progress}</span>
        </div>
      )}

      {/* Success / Error */}
      {!uploading && progress && !error && pendingFiles.length === 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-700 font-medium flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
            {progress}
          </p>
          <p className="text-xs text-green-600 mt-1">
            Click <strong>Mark All Submissions</strong> above to start AI marking.
          </p>
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
