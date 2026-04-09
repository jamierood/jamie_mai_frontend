-- Migration 003: Seed V1 default strategies and active config
-- These are initial prompts — iterate after testing with real submissions.

-- -------------------------------------------------------------------------
-- Response schema (shared across all V1 strategies)
-- -------------------------------------------------------------------------
-- This is the JSON Schema that Gemini enforces on its output.

-- -------------------------------------------------------------------------
-- Strategy: objective
-- -------------------------------------------------------------------------
INSERT INTO marking_strategies (id, name, description, routing_key, prompt_template, response_schema, model_id, thinking_budget)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'objective_v1',
  'V1 strategy for objective questions (MCQ, true/false, fill-in-the-blank, calculation). Uses Flash for speed.',
  'objective',
  E'You are marking a {{assessment_type}} assessment. This group contains {{total_questions}} objective question(s).\n\nInstructions:\n- For each question, extract the student''s answer verbatim from the submission file. The student_answer must be an exact substring of the submission — preserve punctuation, casing, and line breaks.\n- Compare the extracted answer against the marking criteria provided.\n- Award marks strictly according to the criteria. Do not award partial credit unless the criteria explicitly allow it.\n- For calculations, check both the method and final answer. Award method marks even if the final answer is wrong, if the criteria specify this.\n- Include the page number(s) where you found each answer.\n- Set answer_is_diagram to true only if the answer is primarily a diagram or drawing.\n\n{{feedback_structure_prompt}}\n\nMarking criteria and questions follow below.',
  '{
    "type": "object",
    "properties": {
      "per_question": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "question_number": { "type": "string" },
            "student_answer": { "type": "string" },
            "mark": { "type": "integer" },
            "mark_breakdown": { "type": "string" },
            "student_feedback": { "type": "string" },
            "page_nos": { "type": "array", "items": { "type": "integer" } },
            "answer_is_diagram": { "type": "boolean" }
          },
          "required": ["question_number", "student_answer", "mark", "mark_breakdown", "student_feedback", "page_nos", "answer_is_diagram"]
        }
      }
    },
    "required": ["per_question"]
  }',
  'gemini-2.5-flash',
  2048
);

-- -------------------------------------------------------------------------
-- Strategy: subjective_short
-- -------------------------------------------------------------------------
INSERT INTO marking_strategies (id, name, description, routing_key, prompt_template, response_schema, model_id, thinking_budget)
VALUES (
  'a0000000-0000-0000-0000-000000000002',
  'subjective_short_v1',
  'V1 strategy for short subjective questions (up to 8 marks). Uses Pro for quality.',
  'subjective_short',
  E'You are marking a {{assessment_type}} assessment. This group contains {{total_questions}} short-answer subjective question(s), each worth up to 8 marks.\n\nInstructions:\n- For each question, extract the student''s answer verbatim from the submission file. The student_answer must be an exact substring of the submission — preserve punctuation, casing, and line breaks.\n- Compare the extracted answer against the marking criteria provided.\n- Award marks conservatively. Only award marks that are clearly justified by the student''s answer and the marking criteria.\n- Provide a clear mark breakdown explaining how marks were allocated across each criterion.\n- Write constructive student feedback that explains what was done well and what could be improved.\n- Include the page number(s) where you found each answer.\n- Set answer_is_diagram to true only if the answer is primarily a diagram or drawing.\n\n{{feedback_structure_prompt}}\n\nMarking criteria and questions follow below.',
  '{
    "type": "object",
    "properties": {
      "per_question": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "question_number": { "type": "string" },
            "student_answer": { "type": "string" },
            "mark": { "type": "integer" },
            "mark_breakdown": { "type": "string" },
            "student_feedback": { "type": "string" },
            "page_nos": { "type": "array", "items": { "type": "integer" } },
            "answer_is_diagram": { "type": "boolean" }
          },
          "required": ["question_number", "student_answer", "mark", "mark_breakdown", "student_feedback", "page_nos", "answer_is_diagram"]
        }
      }
    },
    "required": ["per_question"]
  }',
  'gemini-2.5-pro',
  4096
);

-- -------------------------------------------------------------------------
-- Strategy: subjective_long
-- -------------------------------------------------------------------------
INSERT INTO marking_strategies (id, name, description, routing_key, prompt_template, response_schema, model_id, thinking_budget)
VALUES (
  'a0000000-0000-0000-0000-000000000003',
  'subjective_long_v1',
  'V1 strategy for long subjective questions (9+ marks). Extended response, essay-style. Uses Pro with higher thinking budget.',
  'subjective_long',
  E'You are marking a {{assessment_type}} assessment. This group contains {{total_questions}} extended-response subjective question(s), each worth 9 or more marks.\n\nInstructions:\n- For each question, extract the student''s answer verbatim from the submission file. The student_answer must be an exact substring of the submission — preserve punctuation, casing, and line breaks. For long answers, include the full text.\n- Compare the extracted answer against the marking criteria provided.\n- Award marks conservatively. Only award marks that are clearly justified by the student''s answer and the marking criteria. For extended responses, carefully evaluate the depth, accuracy, and completeness of the answer.\n- Provide a detailed mark breakdown explaining how marks were allocated across each criterion or band.\n- Write thorough, constructive student feedback that identifies specific strengths and areas for improvement. Reference specific parts of their answer.\n- Include the page number(s) where you found each answer.\n- Set answer_is_diagram to true only if the answer is primarily a diagram or drawing.\n\n{{feedback_structure_prompt}}\n\nMarking criteria and questions follow below.',
  '{
    "type": "object",
    "properties": {
      "per_question": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "question_number": { "type": "string" },
            "student_answer": { "type": "string" },
            "mark": { "type": "integer" },
            "mark_breakdown": { "type": "string" },
            "student_feedback": { "type": "string" },
            "page_nos": { "type": "array", "items": { "type": "integer" } },
            "answer_is_diagram": { "type": "boolean" }
          },
          "required": ["question_number", "student_answer", "mark", "mark_breakdown", "student_feedback", "page_nos", "answer_is_diagram"]
        }
      }
    },
    "required": ["per_question"]
  }',
  'gemini-2.5-pro',
  8192
);

-- -------------------------------------------------------------------------
-- Strategy: fallback
-- -------------------------------------------------------------------------
INSERT INTO marking_strategies (id, name, description, routing_key, prompt_template, response_schema, model_id, thinking_budget)
VALUES (
  'a0000000-0000-0000-0000-000000000004',
  'fallback_v1',
  'V1 fallback strategy for questions that do not match any specific routing rule.',
  'fallback',
  E'You are marking a {{assessment_type}} assessment. This group contains {{total_questions}} question(s) that did not match a specific marking strategy.\n\nInstructions:\n- For each question, extract the student''s answer verbatim from the submission file. The student_answer must be an exact substring of the submission — preserve punctuation, casing, and line breaks.\n- Compare the extracted answer against the marking criteria provided.\n- Award marks conservatively. Only award marks that are clearly justified by the student''s answer and the marking criteria.\n- Provide a clear mark breakdown explaining how marks were allocated.\n- Write constructive student feedback.\n- Include the page number(s) where you found each answer.\n- Set answer_is_diagram to true only if the answer is primarily a diagram or drawing.\n\n{{feedback_structure_prompt}}\n\nMarking criteria and questions follow below.',
  '{
    "type": "object",
    "properties": {
      "per_question": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "question_number": { "type": "string" },
            "student_answer": { "type": "string" },
            "mark": { "type": "integer" },
            "mark_breakdown": { "type": "string" },
            "student_feedback": { "type": "string" },
            "page_nos": { "type": "array", "items": { "type": "integer" } },
            "answer_is_diagram": { "type": "boolean" }
          },
          "required": ["question_number", "student_answer", "mark", "mark_breakdown", "student_feedback", "page_nos", "answer_is_diagram"]
        }
      }
    },
    "required": ["per_question"]
  }',
  'gemini-2.5-pro',
  4096
);

-- -------------------------------------------------------------------------
-- Active strategy config — routing table
-- -------------------------------------------------------------------------
INSERT INTO active_strategy_config (routing_key, strategy_id, priority, routing_rule, is_fallback)
VALUES
  ('objective', 'a0000000-0000-0000-0000-000000000001', 1, '{"question_category": "objective"}', false),
  ('subjective_short', 'a0000000-0000-0000-0000-000000000002', 2, '{"question_category": "subjective", "max_marks": 8}', false),
  ('subjective_long', 'a0000000-0000-0000-0000-000000000003', 3, '{"question_category": "subjective", "min_marks": 9}', false),
  ('fallback', 'a0000000-0000-0000-0000-000000000004', 10, '{}', true);
