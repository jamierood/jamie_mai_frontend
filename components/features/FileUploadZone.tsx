"use client";

import { useCallback, useState, useRef } from "react";

interface FileUploadZoneProps {
  bucket: string;
  storagePath: string;
  accept?: string;
  onUploadComplete: (filePath: string, fileName: string) => void;
  label?: string;
  multiple?: boolean;
  onMultiUploadComplete?: (files: Array<{ filePath: string; fileName: string }>) => void;
}

export default function FileUploadZone({
  bucket,
  storagePath,
  accept = ".pdf",
  onUploadComplete,
  label = "Drop PDF here or click to select",
  multiple = false,
  onMultiUploadComplete,
}: FileUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFile = useCallback(
    async (file: File): Promise<{ filePath: string; fileName: string }> => {
      // Step 1: Get signed upload URL from our API
      const signResponse = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bucket,
          storagePath,
          fileName: file.name,
          contentType: file.type || "application/pdf",
        }),
      });

      if (!signResponse.ok) {
        const data = await signResponse.json();
        throw new Error(data.error || "Failed to get upload URL");
      }

      const { signedUrl, token, filePath } = await signResponse.json();

      // Step 2: Upload directly to Supabase Storage using signed URL
      const uploadResponse = await fetch(signedUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type || "application/pdf",
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed: ${uploadResponse.statusText}`);
      }

      return { filePath, fileName: file.name };
    },
    [bucket, storagePath]
  );

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      if (fileArray.length === 0) return;

      setUploading(true);
      setError(null);

      try {
        if (multiple && fileArray.length > 1) {
          const results: Array<{ filePath: string; fileName: string }> = [];
          for (let i = 0; i < fileArray.length; i++) {
            setProgress(`Uploading ${i + 1} of ${fileArray.length}...`);
            const result = await uploadFile(fileArray[i]);
            results.push(result);
          }
          setProgress(`${fileArray.length} files uploaded`);
          onMultiUploadComplete?.(results);
        } else {
          setProgress(`Uploading ${fileArray[0].name}...`);
          const result = await uploadFile(fileArray[0]);
          setProgress(`Uploaded: ${result.fileName}`);
          onUploadComplete(result.filePath, result.fileName);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [multiple, uploadFile, onUploadComplete, onMultiUploadComplete]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"}
          ${uploading ? "cursor-default" : "cursor-pointer"}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <div className="text-sm">
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              {/* Pulsing progress bar */}
              <div className="w-48 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full animate-pulse w-3/4" />
              </div>
              <span className="text-blue-600 font-medium">{progress}</span>
            </div>
          ) : progress && !error ? (
            <span className="text-green-600 font-medium flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              {progress}
            </span>
          ) : (
            <span className="text-gray-500">{label}</span>
          )}
        </div>
      </div>
      {error && (
        <p className="mt-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
