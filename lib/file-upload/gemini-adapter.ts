import type { FileUploadAdapter } from "./adapter";
import { GEMINI_FILE_TTL_HOURS } from "./adapter";
import type { FileReference } from "@/types/marking";

const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100 MB
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 2000;

export class GeminiFileUploadAdapter implements FileUploadAdapter {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey ?? process.env.GEMINI_API_KEY!;
    if (!this.apiKey) {
      throw new Error("GEMINI_API_KEY is required");
    }
  }

  isValid(uploadedAt: Date): boolean {
    const ageMs = Date.now() - uploadedAt.getTime();
    const ttlMs = GEMINI_FILE_TTL_HOURS * 60 * 60 * 1000;
    return ageMs < ttlMs;
  }

  async upload(
    fileBuffer: ArrayBuffer,
    fileName: string,
    mimeType: string
  ): Promise<FileReference> {
    // Validate before upload
    if (fileBuffer.byteLength === 0) {
      throw new UploadError("FILE_EMPTY", "File buffer is empty");
    }
    if (fileBuffer.byteLength > MAX_FILE_SIZE_BYTES) {
      throw new UploadError(
        "FILE_TOO_LARGE",
        `File size ${(fileBuffer.byteLength / 1024 / 1024).toFixed(1)}MB exceeds 100MB limit`
      );
    }

    let lastError: Error | null = null;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const uri = await this.executeUpload(fileBuffer, fileName, mimeType);
        return {
          provider: "gemini",
          uri,
          uploadedAt: new Date(),
        };
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        if (attempt < MAX_RETRIES - 1) {
          const delay = BASE_DELAY_MS * Math.pow(2, attempt);
          await sleep(delay);
        }
      }
    }

    throw new UploadError(
      "FILE_UPLOAD_FAILED",
      `Upload failed after ${MAX_RETRIES} attempts: ${lastError?.message}`
    );
  }

  private async executeUpload(
    fileBuffer: ArrayBuffer,
    fileName: string,
    mimeType: string
  ): Promise<string> {
    // Step 1: Initiate resumable upload
    const initResponse = await fetch(
      `https://generativelanguage.googleapis.com/upload/v1beta/files?key=${this.apiKey}`,
      {
        method: "POST",
        headers: {
          "X-Goog-Upload-Protocol": "resumable",
          "X-Goog-Upload-Command": "start",
          "X-Goog-Upload-Header-Content-Length": String(fileBuffer.byteLength),
          "X-Goog-Upload-Header-Content-Type": mimeType,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          file: {
            display_name: fileName,
          },
        }),
      }
    );

    if (!initResponse.ok) {
      const body = await initResponse.text();
      throw new Error(`Upload init failed (${initResponse.status}): ${body}`);
    }

    const uploadUrl = initResponse.headers.get("X-Goog-Upload-URL");
    if (!uploadUrl) {
      throw new Error("No upload URL returned from Gemini Files API");
    }

    // Step 2: Upload the file bytes
    const uploadResponse = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Length": String(fileBuffer.byteLength),
        "X-Goog-Upload-Offset": "0",
        "X-Goog-Upload-Command": "upload, finalize",
      },
      body: fileBuffer,
    });

    if (!uploadResponse.ok) {
      const body = await uploadResponse.text();
      throw new Error(`Upload failed (${uploadResponse.status}): ${body}`);
    }

    const result = await uploadResponse.json();
    const fileUri = result?.file?.uri;

    if (!fileUri) {
      throw new Error("No file URI in upload response");
    }

    return fileUri;
  }
}

export class UploadError extends Error {
  constructor(
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "UploadError";
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
