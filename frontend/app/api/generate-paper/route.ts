import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type, Schema } from "@google/genai";

export const maxDuration = 60;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const paperSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    generalInstructions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    sections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sectionName: { type: Type.STRING },
          sectionTitle: { type: Type.STRING },
          sectionInstruction: { type: Type.STRING },
          sectionTotalMarks: { type: Type.NUMBER },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                qNo: { type: Type.STRING },
                questionText: { type: Type.STRING },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                subQuestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                caseStudyItems: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      prompt: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: ["prompt", "options"],
                  },
                  description:
                    "For Case-Study questions: exactly 4 MCQ sub-questions (1 mark each) with 4 options ['(A) ...', '(B) ...', '(C) ...', '(D) ...']. Empty array otherwise.",
                },
                orOption: {
                  type: Type.STRING,
                  description:
                    "Internal choice text printed after OR. Empty string if no internal choice.",
                },
                marks: { type: Type.NUMBER },
                answerOrHint: { type: Type.STRING },
              },
              required: ["qNo", "questionText", "marks", "answerOrHint"],
            },
          },
        },
        required: [
          "sectionName",
          "sectionTitle",
          "sectionInstruction",
          "sectionTotalMarks",
          "questions",
        ],
      },
    },
  },
  required: ["generalInstructions", "sections"],
};

const CANDIDATE_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.8-flash-lite",
  "gemini-3.5-flash",
  "gemini-3-flash-preview",
];

function getBoardBlueprint(
  board: string,
  stream: string,
  subject: string,
  totalMarks: number
): string {
  if (!board.toLowerCase().includes("cbse")) {
    return `Maharashtra State Board (HSC) pattern:
- Section A: Q.1 MCQs (1M each) + Q.2 VSA (1M each) — all compulsory.
- Section B: Short Answer I (2M each) with overall section choice (e.g., "Attempt any EIGHT of the following").
- Section C: Short Answer II (3M each) with overall section choice.
- Section D: Long Answer (4M each) with overall section choice.
- Leave orOption empty ("") and caseStudyItems as [] for HSC; HSC uses section-level "Attempt any X" choice.`;
  }

  const subj = subject.toLowerCase();
  const isMaths = subj.includes("math");
  const isCommerce =
    stream.toLowerCase().includes("commerce") ||
    subj.includes("account") ||
    subj.includes("business") ||
    subj.includes("econ");

  if (isMaths && totalMarks === 80) {
    return `EXACT CBSE 2026-27 Class 12 Mathematics (041) — 80 Marks, 38 compulsory questions:
- SECTION A (20M): 18 MCQs + 2 Assertion-Reason (Q.1–Q.20, 1M each). No OR.
- SECTION B (10M): 5 VSA (Q.21–Q.25, 2M each). Put an internal choice in orOption for exactly 2 questions.
- SECTION C (18M): 6 SA (Q.26–Q.31, 3M each). Put an internal choice in orOption for exactly 3 questions.
- SECTION D (20M): 4 Long Answer (Q.32–Q.35, 5M each). Put an internal choice in orOption for exactly 2 questions.
- SECTION E (12M): 3 Case-Study questions (Q.36–Q.38, 4M each). Passage/data in questionText; leave subQuestions as [] and orOption as ""; put exactly 4 MCQs (1M each) in caseStudyItems, each with 4 options ['(A) ...', '(B) ...', '(C) ...', '(D) ...'].`;
  }

  if (isCommerce && totalMarks === 80) {
    return `EXACT CBSE 2026-27 Class 12 Commerce (${subject}) — 80 Marks, 34 compulsory questions:
- SECTION A (20M): 20 objective/MCQ questions (Q.1–Q.20, 1M each). Include 3–4 short case/statement MCQs.
- SECTION B (12M): 4 Short Answer I (Q.21–Q.24, 3M each). Put orOption on 1–2 questions.
- SECTION C (24M): 6 Short Answer II (Q.25–Q.30, 4M each). Include 2 case/situation-based prompts; put orOption on 2 questions.
- SECTION D (24M): 4 Long Answer (Q.31–Q.34, 6M each). Put orOption on 2 questions.`;
  }

  if (!isMaths && !isCommerce && totalMarks === 70) {
    return `EXACT CBSE 2026-27 Class 12 ${subject} — 70 Marks, 33 compulsory questions:
- SECTION A (16M): 12 MCQs (Q.1–Q.12) + 4 Assertion-Reason (Q.13–Q.16), 1M each. No OR.
- SECTION B (10M): 5 Short Answer I (Q.17–Q.21, 2M each). Put an internal choice in orOption for exactly 1 question.
- SECTION C (21M): 7 Short Answer II (Q.22–Q.28, 3M each). Put an internal choice in orOption for exactly 1 question.
- SECTION D (8M): 2 Case-Study questions (Q.29–Q.30, 4M each). Passage/data in questionText; leave subQuestions as [] and orOption as ""; put exactly 4 MCQs (1M each) in caseStudyItems, each with 4 options ['(A) ...', '(B) ...', '(C) ...', '(D) ...'].
- SECTION E (15M): 3 Long Answer (Q.31–Q.33, 5M each). Put an internal choice in orOption for ALL 3 questions.`;
  }

  return `CBSE 2026-27 scaled blueprint (${totalMarks} Marks):
- Every question is compulsory. NEVER write "Attempt any X" in sectionInstruction.
- Use sections A..E matching the checked formats so sectionTotalMarks sums to EXACTLY ${totalMarks}.
- Assertion-Reason questions MUST use the 4 standard CBSE options:
  (A) Both A and R are true and R is the correct explanation of A.
  (B) Both A and R are true but R is not the correct explanation of A.
  (C) A is true but R is false.
  (D) A is false but R is true.
- Case-Study questions (4M each): passage/data in questionText; leave subQuestions as [] and orOption as ""; put exactly 4 MCQs (1M each) in caseStudyItems, each with 4 options ['(A) ...', '(B) ...', '(C) ...', '(D) ...'].
- Provide per-question internal choices in orOption on ~33% of subjective questions (at least one 2M/3M and all 5M questions), matched in chapter and marks.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      docType,
      board,
      stream,
      subject,
      chapters,
      testTitle,
      totalMarks,
      duration,
      selectedFormats,
      difficulty,
      customInstructions,
    } = body;

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing in .env.local" },
        { status: 500 }
      );
    }

    const blueprint = getBoardBlueprint(
      board,
      stream,
      subject,
      Number(totalMarks)
    );

    const prompt = `Create an exam-ready ${docType} for TEJ Institute (${board}, ${stream} Stream).
Subject: ${subject} | Chapters: ${chapters} | Test Title: ${testTitle}
Target Marks: ${totalMarks} | Duration: ${duration} | Difficulty: ${difficulty}
Checked Formats: ${selectedFormats.join(", ")}
${customInstructions ? `Notes: ${customInstructions}` : ""}

${
  docType === "Question Paper"
    ? `FOLLOW THIS BLUEPRINT STRICTLY:\n${blueprint}\nSum of sectionTotalMarks MUST equal ${totalMarks}.`
    : `Question Bank rules: group high-yield board questions by the checked formats. For Case-Study questions, populate caseStudyItems (4 MCQs × 1M) and leave subQuestions [] and orOption "".`
}

Formatting rules:
- Use 4 options ['(A) ...', '(B) ...', '(C) ...', '(D) ...'] ONLY for MCQs and Assertion-Reason.
- For Case-Study questions, populate caseStudyItems (4 MCQs × 1M) and leave subQuestions [] and orOption "".
- Put internal-choice alternates in orOption (same marks and topic), never stuffed inside questionText. Leave orOption "" when there is no choice.
- Write clean Unicode math/chemistry symbols (², ³, ×, Δ, θ, π, Ω, μ) with NO $ wrappers.
- Give concise marking-scheme answers in answerOrHint (for case studies, list (i)–(iv) option letters).`;

    let response;
    let lastError: unknown;

    for (const modelName of CANDIDATE_MODELS) {
      try {
        response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: paperSchema,
            temperature: 0.3,
            thinkingConfig: { thinkingBudget: 0 },
          },
        });
        if (response?.text) break;
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isRetryable =
          msg.includes("404") ||
          msg.includes("NOT_FOUND") ||
          msg.includes("503") ||
          msg.includes("UNAVAILABLE") ||
          msg.includes("429") ||
          msg.includes("high demand") ||
          msg.includes("thinking");

        if (!isRetryable) {
          throw err;
        }
      }
    }

    if (!response?.text) {
      throw (
        lastError ||
        new Error("All Gemini models are currently busy. Please retry.")
      );
    }

    return NextResponse.json(JSON.parse(response.text));
  } catch (error: unknown) {
    console.error("Question Builder API Error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate paper.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}