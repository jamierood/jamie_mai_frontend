# File Preparation

## 1. Metadata

| Item | Value |
|------|-------|
| Feature name | File Preparation |
| Parent stage | Stage 5: Processing and Marking Pipeline |
| Sub-stage | Submission File Readiness |
| Status | Draft |
| Priority | Critical |
| Owner | Marking.ai Product |

---

## 2. Purpose and context

Before an LLM can mark a submission, the submission PDF must be accessible to the model as a file reference — not as raw binary content passed through the prompt. In V3, all submission PDFs are uploaded to the Gemini Files API, which returns a file URI. That URI is passed directly into the marking call, allowing Gemini to read the file natively without any OCR or text extraction preprocessing.

There is no separate OCR stage in V3. Gemini reads handwritten and typed PDFs directly in the same multimodal call that performs marking. This is both simpler and more accurate than a two-step OCR-then-mark approach, particularly for the ~60% of submissions that are handwritten.

This brief covers: retrieving the submission file from Supabase Storage, uploading it to the Gemini Files API via resumable upload, receiving and storing the file URI, and handling upload failures.

---

## 3. Why no OCR

Traditional marking pipelines use OCR (e.g. Tesseract) to convert scanned images to text, then pass that text to downstream processing. This approach introduces a lossy intermediate step: OCR errors compound through the pipeline, handwriting recognition is unreliable without specialised models, and the extracted text loses spatial context (page numbers, layout, diagram positions).

Gemini's multimodal capability removes the need for this step. The submission PDF — whether typed or handwritten — is sent directly as a file reference. Gemini extracts content and marks simultaneously in a single call, with full access to the original page layout and image quality.

---

## 4. File retrieval from Supabase Storage

The submission file path is stored in `submissions.file_path`. The marking job uses the Supabase service role key to generate a signed URL or download the file directly from Supabase Storage. The file is then streamed to the Gemini Files API upload endpoint.

The job does not re-download a file that has already been uploaded and has a valid, unexpired Gemini file URI. If `submissions.gemini_file_uri` is populated and the file is within its TTL (48 hours for the Gemini Files API), the existing URI is used and the upload step is skipped.

---

## 5. Gemini Files API upload

Submission PDFs are uploaded using the Gemini Files API resumable upload protocol. This handles large files reliably and provides a file URI that can be referenced in subsequent API calls.

```
POST https://generativelanguage.googleapis.com/upload/v1beta/files
Content-Type: application/pdf
X-Goog-Upload-Protocol: resumable
```

On success, the API returns a file URI in the format:
```
https://generativelanguage.googleapis.com/v1beta/files/{file_id}
```

This URI is stored in `submissions.gemini_file_uri` and used as the file reference in the marking call (see Brief 03).

**MIME type handling**: The upload always sets `mime_type: "application/pdf"` regardless of how the file was originally submitted. All submission files in V3 are stored as PDFs (converted at submission intake if necessary).

---

## 6. File URI TTL and reuse

The Gemini Files API retains uploaded files for **48 hours**. If a reprocess job runs more than 48 hours after the original upload, the existing URI is invalid and the file must be re-uploaded.

The job checks validity before using a cached URI:

```typescript
function isGeminiFileUriValid(uploadedAt: Date): boolean {
  const TTL_HOURS = 47 // conservative margin
  const ageHours = (Date.now() - uploadedAt.getTime()) / (1000 * 60 * 60)
  return ageHours < TTL_HOURS
}
```

`submissions.gemini_file_uploaded_at` records when the file was last uploaded so this check can be made without a round-trip to the Gemini Files API.

---

## 7. Handling upload failures

If the upload fails (network error, API quota exceeded, invalid file), the job does not proceed to marking. It sets the submission status to `FAILED` with error code `FILE_UPLOAD_FAILED` and the full error message is logged.

Retry behaviour follows the global retry policy (see Brief 05). Upload failures are retried up to 3 times with exponential backoff before the job is marked as permanently failed.

Large file uploads use resumable upload semantics, so a partial upload can be resumed rather than restarted from scratch.

---

## 8. File validation

Before uploading, the job performs lightweight validation:

| Check | Failure action |
|-------|---------------|
| File exists in Supabase Storage | `FAILED` with `FILE_NOT_FOUND` |
| File size > 0 bytes | `FAILED` with `FILE_EMPTY` |
| File size < 100 MB | `FAILED` with `FILE_TOO_LARGE` (extremely unlikely in practice) |
| MIME type is PDF | Convert to PDF if image, else `FAILED` |

These checks catch issues introduced at submission intake before they cause a more expensive LLM call to fail.

---

## 9. Data model additions

Two columns are added to the `submissions` table to support file preparation:

| Column | Type | Notes |
|--------|------|-------|
| gemini_file_uri | text | nullable — URI returned by Gemini Files API |
| gemini_file_uploaded_at | timestamptz | nullable — when the file was last uploaded |

---

## 10. Future: multi-provider support

When the marking engine supports providers other than Gemini (OpenAI, Claude), file preparation must handle provider-specific file upload APIs. OpenAI and Claude have different file upload mechanisms.

The approach in V3 is to abstract this behind a `FileUploadAdapter` interface:

```typescript
interface FileUploadAdapter {
  upload(filePath: string, mimeType: string): Promise<FileReference>
}

interface FileReference {
  provider: 'gemini' | 'openai' | 'claude'
  uri: string
  uploadedAt: Date
}
```

The active strategy's `model_id` determines which adapter is used. For V1, only the Gemini adapter is implemented. OpenAI and Claude adapters are added when those providers are supported in the marking engine.

---

## 11. Acceptance criteria

1. A submission PDF is uploaded to the Gemini Files API and the resulting file URI is stored in `submissions.gemini_file_uri` before the marking call is made.
2. If a valid cached URI exists (uploaded within 47 hours), the upload step is skipped and the cached URI is used.
3. Upload failures trigger retry with exponential backoff; after 3 failures the submission is marked `FAILED` with `FILE_UPLOAD_FAILED`.
4. File validation catches missing, empty, or oversized files before an upload is attempted.
5. The `FileUploadAdapter` interface is in place so alternative provider adapters can be added without modifying the job orchestration logic.

---

## 12. Dependencies

**Depends on:**
- Brief 01: Submission Intake and Pipeline Orchestration (provides submission ID and file path)
- Supabase Storage (submission file must be present)
- Gemini Files API credentials in environment

**Feeds into:**
- Brief 03: Marking Engine (consumes the file URI)
