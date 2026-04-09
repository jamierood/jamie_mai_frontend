import type { ExtractionResponse, ExtractedQuestion } from "@/types/assessment-processing";

const SYSTEM_INSTRUCTION =
  "You are an expert educational assessment analyst. Your task is to extract all questions, " +
  "their mark allocations, categories, and marking criteria from a marking guide PDF.\n\n" +
  "Rules:\n" +
  "- Extract every question that has marks allocated to it.\n" +
  "- Preserve question numbers exactly as they appear in the document.\n" +
  "- For each question, determine whether it is objective (has a single correct answer) or " +
  "subjective (requires judgement to mark).\n" +
  "- Classify the subtype based on the answer format expected.\n" +
  "- Extract the full marking criteria, model answer, or rubric for each question. Include " +
  "all detail — do not summarise or abbreviate.\n" +
  "- If a question has sub-parts (e.g. 2a, 2b), extract each sub-part as a separate question " +
  "with its own mark allocation.\n" +
  "- Set confidence to 1.0 when the question, marks, and criteria are clearly stated. " +
  "Lower confidence when you are making assumptions about any field.\n" +
  "- The total_marks field should equal the sum of all individual question marks.\n" +
  "- In extraction_notes, describe any ambiguities or assumptions you made.";

const USER_PROMPT =
  "Extract all questions from the attached marking guide PDF.\n\n" +
  "For each question, provide:\n" +
  "- The question number exactly as printed\n" +
  "- The full question text\n" +
  "- Whether it is objective or subjective\n" +
  "- The specific subtype (short_answer, multiple_choice, true_false, calculation, extended_response, essay)\n" +
  "- The marks allocated\n" +
  "- The complete marking criteria or model answer\n" +
  "- Your confidence in the extraction (0.0 to 1.0)\n\n" +
  "Also determine whether this is an exam-style assessment (multiple discrete questions) " +
  "or an essay assessment (one or few extended writing tasks).";

/** Gemini response schema for structured extraction output */
const EXTRACTION_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    per_question: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question_number: {
            type: "string",
            description:
              "The question number exactly as it appears in the document (e.g. '1', '2a', '3.1')",
          },
          question_text: {
            type: "string",
            description: "The full question text",
          },
          question_category: {
            type: "string",
            enum: ["objective", "subjective"],
          },
          question_subtype: {
            type: "string",
            enum: [
              "short_answer",
              "multiple_choice",
              "true_false",
              "calculation",
              "extended_response",
              "essay",
            ],
          },
          question_type: {
            type: "string",
            description:
              "Optional finer-grained type label if evident (e.g. 'diagram', 'fill_in_blank')",
          },
          marks: {
            type: "integer",
            description: "The number of marks allocated to this question",
          },
          criteria: {
            type: "string",
            description:
              "The marking criteria, model answer, or rubric for this question. Include all detail from the marking guide.",
          },
          confidence: {
            type: "number",
            description:
              "Confidence in the extraction accuracy, from 0.0 to 1.0",
          },
        },
        required: [
          "question_number",
          "question_text",
          "question_category",
          "question_subtype",
          "marks",
          "criteria",
          "confidence",
        ],
      },
    },
    assessment_type_inferred: {
      type: "string",
      enum: ["exam_style", "essay"],
    },
    total_marks: {
      type: "integer",
      description: "The total marks for the entire assessment",
    },
    extraction_notes: {
      type: "string",
      description:
        "Any notes about ambiguities, assumptions, or issues encountered during extraction",
    },
  },
  required: [
    "per_question",
    "assessment_type_inferred",
    "total_marks",
    "extraction_notes",
  ],
};

// ---------------------------------------------------------------------------
// Engine
// ---------------------------------------------------------------------------

export class GeminiExtractionEngine {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey ?? process.env.GEMINI_API_KEY!;
    if (!this.apiKey) {
      throw new Error("GEMINI_API_KEY is required");
    }
  }

  /**
   * Sends the marking guide PDF to Gemini and extracts structured question data.
   */
  async extract(markingGuideFileUri: string): Promise<ExtractionResponse> {
    const MODEL = "gemini-2.5-pro";
    const THINKING_BUDGET = 8192;

    const parts: GeminiPart[] = [
      {
        file_data: {
          file_uri: markingGuideFileUri,
          mime_type: "application/pdf",
        },
      },
      { text: USER_PROMPT },
    ];

    const requestBody = {
      system_instruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      generationConfig: {
        temperature: 0.0,
        response_mime_type: "application/json",
        response_schema: EXTRACTION_RESPONSE_SCHEMA,
        thinkingConfig: {
          thinkingBudget: THINKING_BUDGET,
          includeThoughts: true,
        },
      },
      contents: [
        {
          role: "user",
          parts,
        },
      ],
    };

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${this.apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Gemini extraction API error (${response.status}): ${errorBody}`
      );
    }

    const rawResponse = await response.json();
    return parseExtractionResponse(rawResponse);
  }
}

// ---------------------------------------------------------------------------
// Response parser
// ---------------------------------------------------------------------------

function parseExtractionResponse(raw: GeminiRawResponse): ExtractionResponse {
  const candidates = raw.candidates;
  if (!candidates || candidates.length === 0) {
    throw new Error("No candidates in Gemini extraction response");
  }

  const candidate = candidates[0];
  let thinkingSummary: string | null = null;
  let jsonText: string | null = null;

  for (const part of candidate.content?.parts ?? []) {
    if (part.thought) {
      thinkingSummary = (thinkingSummary ?? "") + (part.text ?? "");
    } else if (part.text) {
      jsonText = part.text;
    }
  }

  if (!jsonText) {
    throw new Error("No JSON content in Gemini extraction response");
  }

  let parsed: RawExtractionResponse;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error(
      `Failed to parse Gemini extraction JSON: ${jsonText.substring(0, 200)}`
    );
  }

  if (!parsed.per_question || !Array.isArray(parsed.per_question)) {
    throw new Error("Extraction response missing per_question array");
  }

  const questions: ExtractedQuestion[] = parsed.per_question.map((q) => ({
    question_number: String(q.question_number),
    question_text: q.question_text ?? "",
    question_category: q.question_category as "objective" | "subjective",
    question_subtype: q.question_subtype as ExtractedQuestion["question_subtype"],
    question_type: q.question_type ?? undefined,
    marks: typeof q.marks === "number" ? q.marks : 0,
    criteria: q.criteria ?? "",
    confidence: typeof q.confidence === "number" ? q.confidence : 0.5,
  }));

  return {
    questions,
    assessmentTypeInferred:
      (parsed.assessment_type_inferred as "exam_style" | "essay") ??
      "exam_style",
    totalMarks: typeof parsed.total_marks === "number" ? parsed.total_marks : 0,
    extractionNotes: parsed.extraction_notes ?? "",
    thinkingSummary,
    rawResponse: raw,
  };
}

// ---------------------------------------------------------------------------
// Gemini API types (internal)
// ---------------------------------------------------------------------------

interface GeminiPart {
  text?: string;
  file_data?: {
    file_uri: string;
    mime_type: string;
  };
  thought?: boolean;
}

interface GeminiRawResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
        thought?: boolean;
      }>;
    };
  }>;
}

interface RawExtractionResponse {
  per_question: Array<{
    question_number: string | number;
    question_text: string;
    question_category: string;
    question_subtype: string;
    question_type?: string;
    marks: number;
    criteria: string;
    confidence: number;
  }>;
  assessment_type_inferred: string;
  total_marks: number;
  extraction_notes: string;
}
