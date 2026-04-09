import type { MarkingEngine } from "./engine";
import type { MarkingPayload, MarkingResponse, PerQuestionResult } from "@/types/marking";

const SYSTEM_INSTRUCTION =
  "You are an expert examiner marking student submissions against a marking guide. " +
  "Mark conservatively — only award marks that are clearly justified by the student's answer " +
  "and the marking criteria. Never fabricate or paraphrase the student answer. Student answers " +
  "must be exact substrings of the provided submission file. Preserve punctuation, casing, and " +
  "line breaks. First, extract each answer verbatim with page references. Then, grade using only " +
  "the extracted text.";

export class GeminiMarkingEngine implements MarkingEngine {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey ?? process.env.GEMINI_API_KEY!;
    if (!this.apiKey) {
      throw new Error("GEMINI_API_KEY is required");
    }
  }

  async mark(payload: MarkingPayload): Promise<MarkingResponse> {
    const {
      submissionFileUri,
      markingGuideFileUri,
      strategy,
      questionData,
    } = payload;

    const assembledPrompt = payload.strategy.promptTemplate
      ? assemblePrompt(payload)
      : "";

    // Build the content parts
    const parts: GeminiPart[] = [
      {
        text: markingGuideFileUri
          ? "The first file is the student's submission. The second file is the marking guide — use it in full, including any diagrams, tables, or visual exemplars, to assess the student's work."
          : "The following file is the student's submission. Use the marking criteria provided in the text below to assess the student's work.",
      },
      {
        file_data: {
          file_uri: submissionFileUri,
          mime_type: "application/pdf",
        },
      },
    ];

    // Only include marking guide PDF if it exists
    if (markingGuideFileUri) {
      parts.push({
        file_data: {
          file_uri: markingGuideFileUri,
          mime_type: "application/pdf",
        },
      });
    }

    parts.push({ text: assembledPrompt });
    parts.push({ text: JSON.stringify(questionData) });

    const requestBody = {
      system_instruction: {
        parts: [{ text: SYSTEM_INSTRUCTION }],
      },
      generationConfig: {
        temperature: 0.0,
        response_mime_type: "application/json",
        response_schema: strategy.responseSchema,
        thinkingConfig: {
          thinkingBudget: strategy.thinkingBudget,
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

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${strategy.modelId}:generateContent?key=${this.apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(
        `Gemini API error (${response.status}): ${errorBody}`
      );
    }

    const rawResponse = await response.json();
    return parseGeminiResponse(rawResponse);
  }
}

function parseGeminiResponse(raw: GeminiRawResponse): MarkingResponse {
  const candidates = raw.candidates;
  if (!candidates || candidates.length === 0) {
    throw new Error("No candidates in Gemini response");
  }

  const candidate = candidates[0];
  let thinkingSummary: string | null = null;
  let jsonText: string | null = null;

  // Extract thinking and content from parts
  for (const part of candidate.content?.parts ?? []) {
    if (part.thought) {
      // This is a thinking part
      thinkingSummary = (thinkingSummary ?? "") + (part.text ?? "");
    } else if (part.text) {
      jsonText = part.text;
    }
  }

  if (!jsonText) {
    throw new Error("No JSON content in Gemini response");
  }

  let parsed: { per_question: RawPerQuestion[] };
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error(`Failed to parse Gemini JSON response: ${jsonText.substring(0, 200)}`);
  }

  if (!parsed.per_question || !Array.isArray(parsed.per_question)) {
    throw new Error("Response missing per_question array");
  }

  const perQuestion: PerQuestionResult[] = parsed.per_question.map((q) => ({
    questionNumber: String(q.question_number),
    studentAnswer: q.student_answer ?? "",
    mark: typeof q.mark === "number" ? q.mark : 0,
    markBreakdown: q.mark_breakdown ?? "",
    studentFeedback: q.student_feedback ?? "",
    pageNos: Array.isArray(q.page_nos) ? q.page_nos : [],
    answerIsDiagram: q.answer_is_diagram === true,
  }));

  return {
    perQuestion,
    thinkingSummary,
    rawResponse: raw,
  };
}

function assemblePrompt(payload: MarkingPayload): string {
  // Delegate to prompt-assembler for template filling
  const { assemblePromptFromTemplate } = require("./prompt-assembler");
  return assemblePromptFromTemplate(payload);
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

interface RawPerQuestion {
  question_number: string | number;
  student_answer: string;
  mark: number;
  mark_breakdown: string;
  student_feedback: string;
  page_nos: number[];
  answer_is_diagram: boolean;
}
