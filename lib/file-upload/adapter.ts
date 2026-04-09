import type { FileReference } from "@/types/marking";

/**
 * Abstract file upload adapter for uploading PDFs to LLM providers.
 * V1: GeminiFileUploadAdapter only.
 * Future: OpenAI, Claude adapters.
 */
export interface FileUploadAdapter {
  /** Upload a file buffer to the provider and return a reference URI */
  upload(
    fileBuffer: ArrayBuffer,
    fileName: string,
    mimeType: string
  ): Promise<FileReference>;

  /** Check if a previously uploaded file URI is still valid based on its upload time */
  isValid(uploadedAt: Date): boolean;
}

/** TTL for Gemini Files API — 48h actual, 47h conservative */
export const GEMINI_FILE_TTL_HOURS = 47;
