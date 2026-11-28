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

    const prompt = `Create an exam-ready ${docType} for TEJ Institute (${board}, ${stream} Stream).
Subject: ${subject} | Chapters: ${chapters} | Test Title: ${testTitle}
Target Marks: ${totalMarks} | Duration: ${duration} | Difficulty: ${difficulty}
Formats to include: ${selectedFormats.join(", ")}
${customInstructions ? `Notes: ${customInstructions}` : ""}

Rules:
- If "Question Paper": sum of sectionTotalMarks across sections MUST equal ${totalMarks} marks, following ${board} section pattern (e.g. Section A MCQs/VSA 1M, Section B SA-I 2M, Section C SA-II 3M, Section D/E Case-Study/LA 4M-5M).
- If "Question Bank": group well-structured board-level questions by the selected formats.
- Include 4 options ['(A) ...', '(B) ...', '(C) ...', '(D) ...'] only for MCQs, and subQuestions ['(i) ...', '(ii) ...'] only for Case Studies.
- Provide concise model answers/key formulas in answerOrHint.`;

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
      throw lastError || new Error("All Gemini models are currently busy. Please retry in a few seconds.");
    }

    return NextResponse.json(JSON.parse(response.text));
  } catch (error: unknown) {
    console.error("Question Builder API Error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate paper.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}