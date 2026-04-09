export interface MockUser {
  name: string;
  email: string;
  role: string;
  initials: string;
}

export interface MockAssessment {
  id: string;
  title: string;
  subject: string;
  level: string;
  questionCount: number;
  totalMarks: number;
}

export type SubmissionStatus = "complete" | "processing" | "failed";
export type ProgressStage = "uploading" | "preparing" | "marking" | "complete" | "failed";
export type ConfidenceLevel = "high" | "medium" | "low";

export interface MockSubmission {
  id: string;
  student: string;
  assessment: string;
  assessmentId: string;
  created: string;
  mark: string | null;
  percentage: number | null;
  progress: string;
  status: SubmissionStatus;
  failureReason?: string;
  failureSuggestion?: string;
}

export interface MockFeedback {
  strengths: string[];
  improvements: string[];
}

export interface MockQuestion {
  id: string;
  number: string;
  questionText: string;
  studentAnswerText: string;
  studentAnswerPdf: string;
  mark: string;
  confidence: ConfidenceLevel;
  confidenceNote: string;
  feedback: MockFeedback;
  rationale: string;
}

export interface MockSection {
  id: string;
  title: string;
  sectionMark: string;
  sectionConfidence: ConfidenceLevel;
  questions: MockQuestion[];
}

export interface MockMarkDetails {
  submissionId: string;
  student: string;
  assessment: string;
  assessmentId: string;
  totalMark: string;
  totalPercentage: number;
  overallConfidence: ConfidenceLevel;
  overallConfidenceNote: string;
  sections: MockSection[];
}
