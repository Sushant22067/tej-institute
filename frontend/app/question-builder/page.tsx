"use client";

import React, { useMemo, useState } from "react";
import {
  FileText,
  Download,
  Sparkles,
  Upload,
  CheckSquare,
  Square,
  Printer,
  BookOpen,
  ClipboardList,
  Loader2,
  Eye,
  EyeOff,
  Edit3,
} from "lucide-react";

interface CaseStudyMcq {
  prompt: string;
  options: string[];
}

interface QuestionItem {
  qNo: string;
  questionText: string;
  options?: string[];
  subQuestions?: string[];
  caseStudyItems?: CaseStudyMcq[];
  orOption?: string;
  marks: number;
  answerOrHint: string;
}

interface SectionItem {
  sectionName: string;
  sectionTitle: string;
  sectionInstruction: string;
  sectionTotalMarks: number;
  questions: QuestionItem[];
}

interface GeneratedPaper {
  generalInstructions: string[];
  sections: SectionItem[];
}

type BoardOption =
  | "CBSE Board"
  | "Maharashtra State Board (HSC)"
  | "Maharashtra State Board (SSC)";

type PatternPreset = {
  id: string;
  label: string;
  board: BoardOption;
  stream: string;
  subject: string;
  totalMarks: number;
  duration: string;
  formats: string[];
  blueprint: string;
};

const PATTERN_PRESETS: PatternPreset[] = [
  {
    id: "cbse-pcmb-70",
    label: "CBSE XII Phy / Chem / Bio (70M)",
    board: "CBSE Board",
    stream: "Science",
    subject: "Physics",
    totalMarks: 70,
    duration: "3 Hours",
    formats: ["MCQ", "Assertion-Reason", "SA-I", "SA-II", "Case-Study", "Long-Answer"],
    blueprint:
      "Latest CBSE Class 12 70M pattern: Sec A 16x1M (12 MCQ + 4 Assertion-Reason), Sec B 5x2M (internal choice in 1), Sec C 7x3M (internal choice in 1), Sec D 2x4M Case-Study (each with 4x1M MCQs), Sec E 3x5M (internal choice in all 3). No overall choice.",
  },
  {
    id: "cbse-maths-80",
    label: "CBSE XII Maths (80M)",
    board: "CBSE Board",
    stream: "Science",
    subject: "Mathematics",
    totalMarks: 80,
    duration: "3 Hours",
    formats: ["MCQ", "Assertion-Reason", "SA-I", "SA-II", "Long-Answer", "Case-Study"],
    blueprint:
      "Latest CBSE Class 12 Maths 80M pattern: Sec A 20x1M (18 MCQ + 2 Assertion-Reason), Sec B 5x2M, Sec C 6x3M, Sec D 4x5M, Sec E 3x4M Case-Study.",
  },
  {
    id: "hsc-pcb-70",
    label: "HSC XII Phy / Chem / Bio (70M)",
    board: "Maharashtra State Board (HSC)",
    stream: "Science",
    subject: "Physics",
    totalMarks: 70,
    duration: "3 Hours",
    formats: ["MCQ", "VSA", "SA-I", "SA-II", "Long-Answer"],
    blueprint:
      "Latest Maharashtra HSC 70M pattern: Sec A Q1 (10x1M MCQ) + Q2 (8x1M VSA), Sec B attempt any 8 of 12 (2M each = 16M), Sec C attempt any 8 of 12 (3M each = 24M), Sec D attempt any 3 of 5 (4M each = 12M). Include numericals per board weightage.",
  },
  {
    id: "hsc-maths-80",
    label: "HSC XII Maths (80M)",
    board: "Maharashtra State Board (HSC)",
    stream: "Science",
    subject: "Mathematics",
    totalMarks: 80,
    duration: "3 Hours",
    formats: ["MCQ", "VSA", "SA-I", "SA-II", "Long-Answer"],
    blueprint:
      "Latest Maharashtra HSC Mathematics 80M pattern: Sec A Q1 (8x2M MCQ = 16M) + Q2 (4x1M VSA = 4M), Sec B attempt any 8 of 12 (2M each = 16M), Sec C attempt any 8 of 12 (3M each = 24M), Sec D attempt any 5 of 8 (4M each = 20M).",
  },
  {
    id: "class10-cbse-80",
    label: "CBSE Class 10 Sci / Maths (80M)",
    board: "CBSE Board",
    stream: "Class 10",
    subject: "Science",
    totalMarks: 80,
    duration: "3 Hours",
    formats: ["MCQ", "Assertion-Reason", "SA-I", "SA-II", "Long-Answer", "Case-Study"],
    blueprint:
      "Latest CBSE Class 10 80M competency pattern: 50% competency/application items, Sec A 20x1M (16 MCQ + 4 Assertion-Reason), Sec B 6x2M, Sec C 7x3M, Sec D 3x5M, Sec E 3x4M Case-Study.",
  },
  {
    id: "class10-ssc-40",
    label: "Maharashtra SSC Sci / Maths (40M)",
    board: "Maharashtra State Board (SSC)",
    stream: "Class 10",
    subject: "Science",
    totalMarks: 40,
    duration: "2 Hours",
    formats: ["MCQ", "VSA", "SA-I", "SA-II", "Long-Answer"],
    blueprint:
      "Latest Maharashtra SSC 40M pattern: Q1(A) 5x1M MCQ, Q1(B) 5x1M objective/VSA, Q2(A) scientific reasons/activities (attempt 2 of 3, 2M each), Q2(B) attempt 3 of 5 (2M each), Q3 attempt 5 of 8 (3M each), Q4 attempt 1 of 2 (5M).",
  },
];

const QUESTION_FORMATS = [
  { id: "MCQ", label: "MCQ (Multiple Choice - 1M / 2M)" },
  { id: "Assertion-Reason", label: "Assertion & Reason (1M)" },
  { id: "VSA", label: "VSA (Very Short Answer - 1M)" },
  { id: "SA-I", label: "Short Answer - I (2 Marks)" },
  { id: "SA-II", label: "Short Answer - II (3 Marks)" },
  { id: "Case-Study", label: "Case Study (4 × 1M MCQs)" },
  { id: "Long-Answer", label: "Long Answer / Derivations (4M / 5M)" },
];

const ROMAN_SUB = ["(i)", "(ii)", "(iii)", "(iv)"];

function formatMathText(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/\$\$/g, "")
    .replace(/\$/g, "")
    .replace(/\\cdot/g, "·")
    .replace(/\\times/g, "×")
    .replace(/\\div/g, "÷")
    .replace(/\\pm/g, "±")
    .replace(/\\approx/g, "≈")
    .replace(/\\neq/g, "≠")
    .replace(/\\leq/g, "≤")
    .replace(/\\geq/g, "≥")
    .replace(/\\ll/g, "<<")
    .replace(/\\gg/g, ">>")
    .replace(/\\rightarrow|\\to/g, "→")
    .replace(/\\rightleftharpoons/g, "⇌")
    .replace(/\\Delta/g, "Δ")
    .replace(/\\theta/g, "θ")
    .replace(/\\pi/g, "π")
    .replace(/\\omega/g, "ω")
    .replace(/\\Omega/g, "Ω")
    .replace(/\\mu/g, "μ")
    .replace(/\\lambda/g, "λ")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\gamma/g, "γ")
    .replace(/\\tau/g, "τ")
    .replace(/\\phi/g, "φ")
    .replace(/\\rho/g, "ρ")
    .replace(/\\sigma/g, "σ")
    .replace(/\\epsilon_0|\\varepsilon_0/g, "ε₀")
    .replace(/\\epsilon|\\varepsilon/g, "ε")
    .replace(/\\circ/g, "°")
    .replace(/\\sqrt\{([^}]+)\}/g, "√($1)")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1/$2)")
    .replace(/\\underline\{([^}]+)\}/g, "$1")
    .replace(/\\text\{([^}]+)\}/g, "$1")
    .replace(/~/g, " ")
    .replace(/\^\{([^}]+)\}/g, "^$1")
    .replace(/_\{([^}]+)\}/g, "$1")
    .replace(/([A-Za-z0-9])\^2(?!\d)/g, "$1²")
    .replace(/([A-Za-z0-9])\^3(?!\d)/g, "$1³")
    .replace(/\s+/g, " ")
    .trim();
}

function stripLeadingSubIndex(prompt: string): string {
  return prompt.replace(/^\s*(?:\([ivxIVX1-4]+\)|[ivxIVX1-4]+[.)])\s*/, "");
}

function normalizeOptions(options?: string[]): string[] {
  if (!options || options.length === 0) return [];
  const cleaned = options.map((opt) =>
    formatMathText(opt).replace(/^\(\s*([A-Da-d1-4])\s*\)\s*/, (_, label) => {
      const map: Record<string, string> = {
        "1": "A",
        "2": "B",
        "3": "C",
        "4": "D",
      };
      const letter = map[label] || label.toUpperCase();
      return `(${letter}) `;
    })
  );
  return cleaned.sort((a, b) => a.localeCompare(b));
}

function toPdfAscii(str: string): string {
  const supMap: Record<string, string> = {
    "⁰": "0",
    "¹": "1",
    "²": "2",
    "³": "3",
    "⁴": "4",
    "⁵": "5",
    "⁶": "6",
    "⁷": "7",
    "⁸": "8",
    "⁹": "9",
    "⁺": "+",
    "⁻": "-",
  };
  const subMap: Record<string, string> = {
    "₀": "0",
    "₁": "1",
    "₂": "2",
    "₃": "3",
    "₄": "4",
    "₅": "5",
    "₆": "6",
    "₇": "7",
    "₈": "8",
    "₉": "9",
  };

  return formatMathText(str)
    .replace(
      /[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g,
      (m) => `^${[...m].map((c) => supMap[c]).join("")}`
    )
    .replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (m) => [...m].map((c) => subMap[c]).join(""))
    .replace(/Δ/g, "Delta ")
    .replace(/θ/g, "theta")
    .replace(/π/g, "pi")
    .replace(/ω/g, "omega")
    .replace(/Ω/g, "ohm")
    .replace(/μ/g, "u")
    .replace(/λ/g, "lambda")
    .replace(/α/g, "alpha")
    .replace(/β/g, "beta")
    .replace(/γ/g, "gamma")
    .replace(/τ/g, "tau")
    .replace(/φ/g, "phi")
    .replace(/ρ/g, "rho")
    .replace(/σ/g, "sigma")
    .replace(/ε/g, "epsilon")
    .replace(/√/g, "sqrt")
    .replace(/→/g, "->")
    .replace(/⇌/g, "<=>")
    .replace(/≤/g, "<=")
    .replace(/≥/g, ">=")
    .replace(/≠/g, "!=")
    .replace(/≈/g, "~=")
    .replace(/±/g, "+/-")
    .replace(/×/g, "x")
    .replace(/÷/g, "/")
    .replace(/·/g, ".")
    .replace(/°/g, " deg")
    .replace(/[–—]/g, "-")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E]/g, "");
}

function getLatestBlueprint(
  board: BoardOption,
  stream: string,
  subject: string,
  totalMarks: number
): string {
  const sub = subject.trim().toLowerCase();
  const isMaths = sub.includes("math");

  if (board === "Maharashtra State Board (HSC)") {
    if (isMaths) {
      return `Follow latest Maharashtra HSC Class 12 Mathematics (${totalMarks}M) blueprint: Sec A Q1 MCQ (2M each) + Q2 VSA (1M each), Sec B attempt-any (2M each), Sec C attempt-any (3M each), Sec D attempt-any theorems/long problems (4M each). Scale section counts cleanly to ${totalMarks}M.`;
    }
    return `Follow latest Maharashtra HSC Science (${totalMarks}M) blueprint: Sec A Q1 MCQ (1M each) + Q2 VSA (1M each), Sec B attempt-any (2M each), Sec C attempt-any (3M each), Sec D attempt-any (4M each). Balance definitions, laws, diagrams, and numericals cleanly to ${totalMarks}M.`;
  }

  if (board === "Maharashtra State Board (SSC)" || stream === "Class 10") {
    if (board === "Maharashtra State Board (SSC)") {
      return `Follow latest Maharashtra SSC Class 10 (${totalMarks}M) activity-sheet pattern: Q1(A) MCQ, Q1(B) 1M objective/VSA, Q2 scientific reasons/activities/short notes (2M each), Q3 application/diagram/numerical questions (3M each), Q4 analytical/paragraph-based (5M). Scale cleanly to ${totalMarks}M.`;
    }
    return `Follow latest CBSE Class 10 (${totalMarks}M) competency pattern (~50% competency/application): Sec A MCQ + Assertion-Reason (1M), Sec B VSA/SA-I (2M), Sec C SA-II (3M), Sec D Long Answer (5M), Sec E Case-Study (4x1M MCQs). Scale cleanly to ${totalMarks}M.`;
  }

  if (isMaths) {
    return `Follow latest CBSE Class 12 Mathematics (${totalMarks}M) blueprint: Sec A MCQ + Assertion-Reason (1M), Sec B 2M, Sec C 3M, Sec D 5M, Sec E 4M Case-Study. No overall choice; internal choices in selected questions only. Scale cleanly to ${totalMarks}M.`;
  }

  return `Follow latest CBSE Class 12 Science (${totalMarks}M) blueprint: Sec A MCQ + Assertion-Reason (1M), Sec B 2M, Sec C 3M, Sec D 4M Case-Study (4x1M MCQs), Sec E 5M. No overall choice; internal choices in selected questions only. Scale cleanly to ${totalMarks}M.`;
}

async function resolveLogoBase64(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith("data:image/")) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export default function TejQuestionBuilderPage() {
  const [instituteName, setInstituteName] = useState("TEJ INSTITUTE");
  const [instituteSubtext, setInstituteSubtext] = useState(
    "Focused Learning. Strong Foundations. | X • XI • XII (Science) • JEE • NEET • MHT-CET"
  );
  const [logoUrl, setLogoUrl] = useState<string>("/icons/icon-192.png");

  const [docType, setDocType] = useState<"Question Paper" | "Question Bank">(
    "Question Paper"
  );
  const [activePresetId, setActivePresetId] = useState<string>("cbse-pcmb-70");
  const [board, setBoard] = useState<BoardOption>("CBSE Board");
  const [stream, setStream] = useState("Science");
  const [subject, setSubject] = useState("Physics");
  const [chapters, setChapters] = useState(
    "Electrostatics, Current Electricity, Magnetism & Matter, EMI, AC & EM Waves"
  );
  const [testTitle, setTestTitle] = useState("R2-01");
  const [examDate, setExamDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [totalMarks, setTotalMarks] = useState<number>(70);
  const [duration, setDuration] = useState("3 Hours");
  const [difficulty, setDifficulty] = useState("Board Standard (Moderate)");
  const [selectedFormats, setSelectedFormats] = useState<string[]>([
    "MCQ",
    "Assertion-Reason",
    "SA-I",
    "SA-II",
    "Case-Study",
    "Long-Answer",
  ]);
  const [customInstructions, setCustomInstructions] = useState("");

  const [loading, setLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paperData, setPaperData] = useState<GeneratedPaper | null>(null);
  const [includeAnswerKey, setIncludeAnswerKey] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const activeBlueprint = useMemo(() => {
    const preset = PATTERN_PRESETS.find((p) => p.id === activePresetId);
    if (
      preset &&
      preset.board === board &&
      preset.stream === stream &&
      preset.totalMarks === totalMarks &&
      preset.subject.toLowerCase() === subject.trim().toLowerCase()
    ) {
      return preset.blueprint;
    }
    return getLatestBlueprint(board, stream, subject, totalMarks);
  }, [activePresetId, board, stream, subject, totalMarks]);

  const applyPreset = (preset: PatternPreset) => {
    setActivePresetId(preset.id);
    setBoard(preset.board);
    setStream(preset.stream);
    setSubject(preset.subject);
    setTotalMarks(preset.totalMarks);
    setDuration(preset.duration);
    setSelectedFormats(preset.formats);
    setError(null);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setLogoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const toggleFormat = (id: string) => {
    setSelectedFormats((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return "";
    const [y, m, d] = dateStr.split("-");
    return `${d}/${m}/${y}`;
  };

  const handleGenerate = async () => {
    if (selectedFormats.length === 0) {
      setError("Please select at least one question format.");
      return;
    }
    if (!subject.trim() || !chapters.trim()) {
      setError("Please enter both Subject and Chapter name(s).");
      return;
    }

    setLoading(true);
    setError(null);

    const mergedInstructions = [
      activeBlueprint,
      customInstructions.trim(),
    ]
      .filter(Boolean)
      .join(" ");

    try {
      const res = await fetch("/api/generate-paper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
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
          customInstructions: mergedInstructions,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate paper");
      setPaperData(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!paperData) return;
    setDownloadingPdf(true);
    setError(null);

    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 14;
      const contentWidth = pageWidth - margin * 2;
      let y = 13;

      const ensureSpace = (neededMm: number) => {
        if (y + neededMm > pageHeight - 15) {
          doc.addPage();
          y = 14;
        }
      };

      const base64Logo = await resolveLogoBase64(logoUrl);
      if (base64Logo) {
        try {
          const imgFormat = base64Logo.includes("image/jpeg") ? "JPEG" : "PNG";
          doc.addImage(base64Logo, imgFormat, margin, y, 15, 15);
        } catch {
          // Ignore image load errors
        }
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text(toPdfAscii(instituteName.toUpperCase()), pageWidth / 2, y + 5.5, {
        align: "center",
      });

      if (instituteSubtext) {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.8);
        doc.text(toPdfAscii(instituteSubtext), pageWidth / 2, y + 10.5, {
          align: "center",
        });
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text(
        toPdfAscii(`${board}  |  ${stream}  |  ${docType}`).toUpperCase(),
        pageWidth / 2,
        y + 15.5,
        { align: "center" }
      );

      y += 18.5;
      doc.setLineWidth(0.6);
      doc.line(margin, y, pageWidth - margin, y);
      doc.setLineWidth(0.2);
      doc.line(margin, y + 1, pageWidth - margin, y + 1);
      y += 5;

      doc.setFontSize(9.5);
      doc.setFont("helvetica", "bold");
      doc.text(`Test Title: ${toPdfAscii(testTitle)}`, margin, y);
      doc.text(`Date: ${formatDisplayDate(examDate)}`, pageWidth - margin, y, {
        align: "right",
      });
      y += 4.8;

      doc.text(`Subject: ${toPdfAscii(subject)}`, margin, y);
      if (docType === "Question Paper") {
        doc.text(
          `Max. Marks: ${totalMarks}   |   Time: ${toPdfAscii(duration)}`,
          pageWidth - margin,
          y,
          { align: "right" }
        );
      } else {
        doc.text("Chapter-Wise Question Bank", pageWidth - margin, y, {
          align: "right",
        });
      }
      y += 4.8;

      const chapterLines = doc.splitTextToSize(
        `Chapter(s): ${toPdfAscii(chapters)}`,
        contentWidth
      );
      doc.text(chapterLines, margin, y);
      y += chapterLines.length * 4.2 + 1.5;

      doc.setLineWidth(0.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += 4.8;

      if (paperData.generalInstructions?.length > 0) {
        doc.setFont("times", "bold");
        doc.setFontSize(9.5);
        doc.text("General Instructions:", margin, y);
        y += 4.2;

        doc.setFont("times", "normal");
        doc.setFontSize(9);
        paperData.generalInstructions.forEach((inst, idx) => {
          const lines = doc.splitTextToSize(
            `${idx + 1}. ${toPdfAscii(inst)}`,
            contentWidth
          );
          ensureSpace(lines.length * 3.8 + 1);
          doc.text(lines, margin, y);
          y += lines.length * 3.8 + 0.6;
        });
        y += 2.5;
      }

      for (const sec of paperData.sections || []) {
        ensureSpace(22);

        doc.setFillColor(242, 244, 247);
        doc.rect(margin, y - 3.5, contentWidth, 6.4, "F");
        doc.setLineWidth(0.35);
        doc.line(margin, y - 3.5, pageWidth - margin, y - 3.5);
        doc.line(margin, y + 2.9, pageWidth - margin, y + 2.9);

        doc.setFont("times", "bold");
        doc.setFontSize(10);
        doc.text(
          toPdfAscii(`${sec.sectionName}: ${sec.sectionTitle}`).toUpperCase(),
          pageWidth / 2,
          y + 0.8,
          { align: "center" }
        );
        y += 7.2;

        doc.setFont("times", "bold");
        doc.setFontSize(9.5);
        const instMaxW =
          docType === "Question Paper" ? contentWidth - 26 : contentWidth;
        const instLines = doc.splitTextToSize(
          toPdfAscii(sec.sectionInstruction),
          instMaxW
        );
        doc.text(instLines, margin, y);
        if (docType === "Question Paper") {
          doc.text(`[${sec.sectionTotalMarks} Marks]`, pageWidth - margin, y, {
            align: "right",
          });
        }
        y += instLines.length * 4.2 + 2;

        for (const q of sec.questions || []) {
          const cleanNo = toPdfAscii(q.qNo).replace(/^Q\.?\s*/i, "Q.");
          const qLines = doc.splitTextToSize(
            `${cleanNo}  ${toPdfAscii(q.questionText)}`,
            contentWidth - 15
          );
          const sortedOpts = normalizeOptions(q.options);
          const orLines = q.orOption?.trim()
            ? doc.splitTextToSize(toPdfAscii(q.orOption), contentWidth - 15)
            : [];

          let blockHeight = qLines.length * 4.4 + 2.2;
          if (sortedOpts.length > 0) {
            blockHeight += Math.ceil(sortedOpts.length / 2) * 4.7 + 1;
          }
          if (q.subQuestions && q.subQuestions.length > 0) {
            blockHeight += q.subQuestions.length * 4.7 + 1;
          }
          if (q.caseStudyItems && q.caseStudyItems.length > 0) {
            for (const item of q.caseStudyItems) {
              const pLines = doc.splitTextToSize(
                toPdfAscii(stripLeadingSubIndex(item.prompt)),
                contentWidth - 10
              );
              blockHeight += pLines.length * 4.2 + 10.5;
            }
          }
          if (orLines.length > 0) {
            blockHeight += orLines.length * 4.4 + 5.5;
          }
          ensureSpace(Math.min(blockHeight, pageHeight - 36));

          doc.setFont("times", "normal");
          doc.setFontSize(10.2);
          doc.text(qLines, margin, y);

          doc.setFont("times", "bold");
          doc.setFontSize(9.5);
          doc.text(`[${q.marks}]`, pageWidth - margin, y, { align: "right" });

          y += qLines.length * 4.4 + 1;

          if (sortedOpts.length > 0) {
            doc.setFont("times", "normal");
            doc.setFontSize(9.6);
            const colWidth = (contentWidth - 10) / 2;
            for (let i = 0; i < sortedOpts.length; i += 2) {
              const leftOpt = doc.splitTextToSize(
                toPdfAscii(sortedOpts[i] || ""),
                colWidth - 2
              );
              const rightOpt = doc.splitTextToSize(
                toPdfAscii(sortedOpts[i + 1] || ""),
                colWidth - 2
              );
              const rowLines = Math.max(leftOpt.length, rightOpt.length);
              ensureSpace(rowLines * 4.1 + 1);
              doc.text(leftOpt, margin + 7, y);
              if (sortedOpts[i + 1]) {
                doc.text(rightOpt, margin + 7 + colWidth, y);
              }
              y += rowLines * 4.1 + 0.8;
            }
            y += 1;
          }

          if (q.subQuestions && q.subQuestions.length > 0) {
            doc.setFont("times", "normal");
            doc.setFontSize(9.6);
            for (const sub of q.subQuestions) {
              const subLines = doc.splitTextToSize(
                toPdfAscii(sub),
                contentWidth - 10
              );
              ensureSpace(subLines.length * 4.1 + 1);
              doc.text(subLines, margin + 7, y);
              y += subLines.length * 4.1 + 0.6;
            }
            y += 1;
          }

          if (q.caseStudyItems && q.caseStudyItems.length > 0) {
            const colWidth = (contentWidth - 14) / 2;
            q.caseStudyItems.forEach((item, idx) => {
              const label = ROMAN_SUB[idx] || `(${idx + 1})`;
              const cleanPrompt = stripLeadingSubIndex(item.prompt);
              const pLines = doc.splitTextToSize(
                `${label} ${toPdfAscii(cleanPrompt)}`,
                contentWidth - 10
              );
              const opts = normalizeOptions(item.options);
              ensureSpace(
                pLines.length * 4.2 + Math.ceil(opts.length / 2) * 4.4 + 2
              );

              doc.setFont("times", "bold");
              doc.setFontSize(9.6);
              doc.text(pLines, margin + 6, y);
              y += pLines.length * 4.2 + 1;

              doc.setFont("times", "normal");
              doc.setFontSize(9.5);
              for (let i = 0; i < opts.length; i += 2) {
                const leftOpt = doc.splitTextToSize(
                  toPdfAscii(opts[i] || ""),
                  colWidth - 2
                );
                const rightOpt = doc.splitTextToSize(
                  toPdfAscii(opts[i + 1] || ""),
                  colWidth - 2
                );
                const rowLines = Math.max(leftOpt.length, rightOpt.length);
                ensureSpace(rowLines * 4.1 + 1);
                doc.text(leftOpt, margin + 11, y);
                if (opts[i + 1]) {
                  doc.text(rightOpt, margin + 11 + colWidth, y);
                }
                y += rowLines * 4.1 + 0.8;
              }
              y += 1.2;
            });
          }

          if (orLines.length > 0) {
            ensureSpace(orLines.length * 4.4 + 6);
            doc.setFont("times", "bold");
            doc.setFontSize(9);
            doc.text("OR", pageWidth / 2, y + 1.5, { align: "center" });
            y += 5;
            doc.setFont("times", "normal");
            doc.setFontSize(10.2);
            doc.text(orLines, margin + 5, y);
            y += orLines.length * 4.4 + 1;
          }

          y += 1.8;
        }
        y += 2.2;
      }

      if (includeAnswerKey && paperData.sections?.length > 0) {
        doc.addPage();
        y = 15;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(11.5);
        doc.text(
          `${toPdfAscii(instituteName)} - ANSWER KEY & MARKING SCHEME`,
          pageWidth / 2,
          y,
          { align: "center" }
        );
        y += 5.5;
        doc.setLineWidth(0.4);
        doc.line(margin, y, pageWidth - margin, y);
        y += 5.5;

        for (const sec of paperData.sections) {
          ensureSpace(12);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9.5);
          doc.text(toPdfAscii(sec.sectionName), margin, y);
          y += 4.5;

          doc.setFont("times", "normal");
          doc.setFontSize(9.5);
          for (const q of sec.questions || []) {
            const ansLines = doc.splitTextToSize(
              `${toPdfAscii(q.qNo)}: ${toPdfAscii(q.answerOrHint)}`,
              contentWidth - 4
            );
            ensureSpace(ansLines.length * 4 + 1.5);
            doc.text(ansLines, margin + 2, y);
            y += ansLines.length * 4 + 1;
          }
          y += 2.5;
        }
      }

      const totalPages = doc.getNumberOfPages();
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(90);
        doc.text(
          `${toPdfAscii(instituteName)}  |  ${toPdfAscii(subject)} (${toPdfAscii(
            testTitle
          )})`,
          margin,
          pageHeight - 8
        );
        doc.text(
          `Page ${p} of ${totalPages}`,
          pageWidth - margin,
          pageHeight - 8,
          { align: "right" }
        );
        doc.setTextColor(0);
      }

      const fileName = `${instituteName.replace(/\s+/g, "_")}_${subject.replace(
        /\s+/g,
        "_"
      )}_${testTitle.replace(/\s+/g, "_")}.pdf`;

      doc.save(fileName);
    } catch (err) {
      console.error("PDF generation failed:", err);
      setError("PDF export failed. Use Clean Print to Save as PDF.");
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <style jsx global>{`
        @page {
          size: A4 portrait;
          margin: 0mm;
        }
        @media print {
          html,
          body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .print-wrapper {
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            display: block !important;
          }
          #printable-paper {
            width: 100% !important;
            min-height: auto !important;
            margin: 0 !important;
            padding: 13mm 15mm !important;
            border: none !important;
            box-shadow: none !important;
          }
          .question-block {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          .section-header-block {
            break-after: avoid !important;
            page-break-after: avoid !important;
          }
          .answer-key-block {
            break-before: page !important;
            page-break-before: always !important;
          }
        }
      `}</style>

      <header className="no-print bg-slate-900 text-white px-4 sm:px-6 py-4 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500 text-slate-950 p-2 rounded-lg font-bold">
            <FileText className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-wide">
              TEJ INSTITUTE — Theory Paper &amp; Question Bank Studio
            </h1>
            <p className="text-xs text-slate-400">
              CBSE, Maharashtra HSC &amp; Class 10 Science Assessment Builder
            </p>
          </div>
        </div>

        {paperData && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setEditMode(!editMode)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition ${
                editMode
                  ? "bg-amber-500 text-slate-950 border-amber-500"
                  : "bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700"
              }`}
            >
              <Edit3 className="w-4 h-4" />
              {editMode ? "Done Editing" : "Edit Preview"}
            </button>

            <button
              onClick={() => {
                setEditMode(false);
                setTimeout(() => window.print(), 100);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition"
            >
              <Printer className="w-4 h-4" />
              Clean Print
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={downloadingPdf}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-500 hover:bg-emerald-600 text-slate-950 transition shadow-sm disabled:opacity-60"
            >
              {downloadingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {downloadingPdf ? "Generating PDF..." : "Download PDF"}
            </button>
          </div>
        )}
      </header>

      <main className="print-wrapper max-w-[1440px] mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="no-print lg:col-span-4 space-y-5 bg-white p-5 rounded-xl border border-slate-200 shadow-sm h-fit">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              1. Output Mode
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setDocType("Question Paper")}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-semibold transition ${
                  docType === "Question Paper"
                    ? "bg-slate-900 text-white shadow"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                Question Paper
              </button>
              <button
                type="button"
                onClick={() => setDocType("Question Bank")}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-semibold transition ${
                  docType === "Question Bank"
                    ? "bg-slate-900 text-white shadow"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                Question Bank
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              2. Latest Exam Pattern Presets
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {PATTERN_PRESETS.map((preset) => {
                const selected = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`px-2.5 py-2 rounded-lg border text-left text-xs font-semibold transition ${
                      selected
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              3. Institute Branding
            </label>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0">
                {logoUrl ? (
                  <img
                    src={logoUrl}
                    alt="Institute Logo"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).style.display =
                        "none";
                    }}
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <span className="text-[10px] text-slate-400 text-center">
                    No Logo
                  </span>
                )}
              </div>
              <div className="flex-1">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md text-xs font-medium cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Institute Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                <p className="text-[11px] text-slate-400 mt-1">
                  PNG/JPG recommended for header
                </p>
              </div>
            </div>

            <input
              type="text"
              value={instituteName}
              onChange={(e) => setInstituteName(e.target.value)}
              placeholder="Institute Name"
              className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none font-semibold"
            />
            <input
              type="text"
              value={instituteSubtext}
              onChange={(e) => setInstituteSubtext(e.target.value)}
              placeholder="Subtitle / Tagline"
              className="w-full px-3 py-1.5 text-base sm:text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none"
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              4. Board &amp; Syllabus Details
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Board
                </label>
                <select
                  value={board}
                  onChange={(e) => setBoard(e.target.value as BoardOption)}
                  className="w-full px-2.5 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white font-medium"
                >
                  <option value="CBSE Board">CBSE Board</option>
                  <option value="Maharashtra State Board (HSC)">
                    Maharashtra HSC Board
                  </option>
                  <option value="Maharashtra State Board (SSC)">
                    Maharashtra SSC (Class 10)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Track
                </label>
                <select
                  value={stream}
                  onChange={(e) => setStream(e.target.value)}
                  className="w-full px-2.5 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white font-medium"
                >
                  <option value="Science">Science (XI / XII)</option>
                  <option value="Class 10">Class 10 (SSC / CBSE)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Physics, Chemistry, Maths, Biology"
                  className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Test Title
                </label>
                <input
                  type="text"
                  value={testTitle}
                  onChange={(e) => setTestTitle(e.target.value)}
                  placeholder="e.g., R2-01 / PRELIM - I"
                  className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Chapter Name(s)
              </label>
              <textarea
                rows={2}
                value={chapters}
                onChange={(e) => setChapters(e.target.value)}
                placeholder="Enter single or multiple chapters..."
                className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-2 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Total Marks
                </label>
                <input
                  type="number"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-base sm:text-sm border border-slate-300 rounded-lg font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Duration
                </label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="3 Hours"
                  className="w-full px-2.5 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-[11px] leading-relaxed text-slate-600">
              <span className="font-bold text-slate-800">Active blueprint: </span>
              {activeBlueprint}
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              5. Question Formats
            </label>
            <div className="space-y-1.5">
              {QUESTION_FORMATS.map((fmt) => {
                const checked = selectedFormats.includes(fmt.id);
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => toggleFormat(fmt.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left text-xs font-medium transition ${
                      checked
                        ? "bg-slate-900/5 border-slate-900 text-slate-900"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-slate-900 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span>{fmt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Difficulty / Focus
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Board Standard (Moderate)">
                  Board Standard (PYQ + Textbook Focus)
                </option>
                <option value="High-Scoring / Competency Based">
                  Competency &amp; Application Based
                </option>
                <option value="Hard / Numerical Heavy">
                  Challenging (Numerical &amp; Derivation Heavy)
                </option>
              </select>
            </div>

            <input
              type="text"
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="Optional: e.g., Include 2 numericals in Section C"
              className="w-full px-3 py-2 text-base sm:text-xs border border-slate-300 rounded-lg"
            />

            <button
              type="button"
              onClick={() => setIncludeAnswerKey(!includeAnswerKey)}
              className="flex items-center gap-2 text-xs font-medium text-slate-700"
            >
              {includeAnswerKey ? (
                <Eye className="w-4 h-4 text-emerald-600" />
              ) : (
                <EyeOff className="w-4 h-4 text-slate-400" />
              )}
              {includeAnswerKey
                ? "Answer Key / Marking Scheme Included"
                : "Answer Key Hidden (Student Copy)"}
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md transition disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating {board.includes("HSC") ? "HSC" : board.includes("SSC") ? "SSC" : "CBSE"} {docType}...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-400" />
                Generate {docType}
              </>
            )}
          </button>
        </div>

        <div className="print-wrapper lg:col-span-8">
          {!paperData && !loading && (
            <div className="no-print h-full min-h-[520px] bg-white rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-slate-400" />
              </div>
              <h2 className="text-lg font-bold text-slate-800">
                Ready to Build Your {docType}
              </h2>
              <p className="text-sm text-slate-500 max-w-md mt-1">
                Pick a board preset on the left, set your chapters, and click{" "}
                <span className="font-semibold text-slate-800">
                  Generate {docType}
                </span>{" "}
                for an A4 exam-ready sheet.
              </p>
            </div>
          )}

          {loading && (
            <div className="no-print h-full min-h-[520px] bg-white rounded-xl border border-slate-200 flex flex-col items-center justify-center p-8 text-center">
              <Loader2 className="w-10 h-10 text-slate-900 animate-spin mb-4" />
              <h3 className="text-base font-bold text-slate-800">
                Drafting {subject} {docType} ({board})...
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Structuring sections and balancing {totalMarks} marks...
              </p>
            </div>
          )}

          {paperData && !loading && (
            <div className="print-wrapper overflow-x-auto pb-8">
              <div
                id="printable-paper"
                contentEditable={editMode}
                suppressContentEditableWarning={true}
                className={`mx-auto bg-white shadow-lg border border-slate-300 text-black font-serif ${
                  editMode ? "ring-2 ring-amber-400 outline-none" : ""
                }`}
                style={{
                  width: "210mm",
                  minHeight: "297mm",
                  padding: "13mm 15mm",
                }}
              >
                <div className="border-b-[3px] border-double border-black pb-3 mb-3">
                  <div className="flex items-center justify-between gap-4">
                    {logoUrl && (
                      <img
                        src={logoUrl}
                        alt="Logo"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display =
                            "none";
                        }}
                        className="w-14 h-14 object-contain"
                      />
                    )}
                    <div className="flex-1 text-center">
                      <h1 className="text-2xl font-extrabold tracking-wider uppercase leading-tight">
                        {instituteName}
                      </h1>
                      {instituteSubtext && (
                        <p className="text-[11px] font-sans font-semibold text-gray-800 mt-0.5">
                          {instituteSubtext}
                        </p>
                      )}
                      <div className="mt-1.5 inline-block px-3.5 py-0.5 border border-black text-[10.5px] font-sans font-bold uppercase tracking-widest">
                        {board} • {stream} • {docType}
                      </div>
                    </div>
                    <div className="w-14 shrink-0" />
                  </div>

                  <table className="mt-3 w-full border-collapse border border-black text-xs font-sans">
                    <tbody>
                      <tr className="border-b border-black">
                        <td className="px-2.5 py-1.5 border-r border-black w-1/2">
                          <span className="font-bold">Test Title:</span>{" "}
                          {testTitle}
                        </td>
                        <td className="px-2.5 py-1.5 w-1/2">
                          <span className="font-bold">Date:</span>{" "}
                          {formatDisplayDate(examDate)}
                        </td>
                      </tr>
                      <tr className="border-b border-black">
                        <td className="px-2.5 py-1.5 border-r border-black">
                          <span className="font-bold">Subject:</span> {subject}
                        </td>
                        <td className="px-2.5 py-1.5">
                          {docType === "Question Paper" ? (
                            <>
                              <span className="font-bold">Max. Marks:</span>{" "}
                              {totalMarks} &nbsp;|&nbsp;{" "}
                              <span className="font-bold">Time:</span>{" "}
                              {duration}
                            </>
                          ) : (
                            <>
                              <span className="font-bold">Format:</span>{" "}
                              Chapter-Wise Question Bank
                            </>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td colSpan={2} className="px-2.5 py-1.5">
                          <span className="font-bold">Chapter(s):</span>{" "}
                          {chapters}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {paperData.generalInstructions?.length > 0 && (
                  <div className="mb-4 text-xs leading-relaxed border-b border-gray-400 pb-2.5">
                    <p className="font-bold uppercase tracking-wide text-[11px] mb-1">
                      General Instructions:
                    </p>
                    <ol className="list-decimal list-inside space-y-0.5">
                      {paperData.generalInstructions.map((inst, idx) => (
                        <li key={idx}>{formatMathText(inst)}</li>
                      ))}
                    </ol>
                  </div>
                )}

                <div className="space-y-5">
                  {paperData.sections?.map((sec, sIdx) => (
                    <div key={sIdx}>
                      <div className="section-header-block">
                        <div className="text-center border-y border-black py-1 mb-1.5 bg-gray-100">
                          <h2 className="text-[13px] font-bold uppercase tracking-wider">
                            {sec.sectionName}: {sec.sectionTitle}
                          </h2>
                        </div>

                        <div className="flex justify-between items-baseline gap-4 text-xs font-bold mb-2.5">
                          <span className="flex-1">
                            {formatMathText(sec.sectionInstruction)}
                          </span>
                          {docType === "Question Paper" && (
                            <span className="shrink-0">
                              [{sec.sectionTotalMarks} Marks]
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3 text-[13.5px] leading-relaxed">
                        {sec.questions?.map((q, qIdx) => {
                          const sortedOptions = normalizeOptions(q.options);
                          return (
                            <div
                              key={qIdx}
                              className="question-block pl-0.5 pb-0.5"
                            >
                              <div className="flex justify-between items-start gap-4">
                                <div className="flex-1">
                                  <span className="font-bold mr-2">
                                    {q.qNo}
                                  </span>
                                  <span>{formatMathText(q.questionText)}</span>
                                </div>
                                <span className="font-bold text-xs shrink-0 tabular-nums">
                                  [{q.marks}]
                                </span>
                              </div>

                              {sortedOptions.length > 0 && (
                                <div className="grid grid-cols-2 gap-x-6 gap-y-1 pl-7 mt-1.5 text-[12.5px]">
                                  {sortedOptions.map((opt, oIdx) => (
                                    <div key={oIdx}>{opt}</div>
                                  ))}
                                </div>
                              )}

                              {q.subQuestions && q.subQuestions.length > 0 && (
                                <div className="pl-7 mt-1.5 space-y-1 text-[12.5px]">
                                  {q.subQuestions.map((sub, subIdx) => (
                                    <div key={subIdx}>
                                      {formatMathText(sub)}
                                    </div>
                                  ))}
                                </div>
                              )}

                              {q.caseStudyItems &&
                                q.caseStudyItems.length > 0 && (
                                  <div className="pl-6 mt-2 space-y-2.5 text-[12.5px]">
                                    {q.caseStudyItems.map((item, idx) => {
                                      const opts = normalizeOptions(
                                        item.options
                                      );
                                      return (
                                        <div
                                          key={idx}
                                          className="question-block"
                                        >
                                          <div className="font-medium">
                                            <span className="font-bold mr-1.5">
                                              {ROMAN_SUB[idx] ||
                                                `(${idx + 1})`}
                                            </span>
                                            {formatMathText(
                                              stripLeadingSubIndex(item.prompt)
                                            )}
                                          </div>
                                          <div className="grid grid-cols-2 gap-x-6 gap-y-0.5 pl-5 mt-1">
                                            {opts.map((opt, oIdx) => (
                                              <div key={oIdx}>{opt}</div>
                                            ))}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}

                              {q.orOption && q.orOption.trim() && (
                                <div className="mt-1.5 pl-7">
                                  <div className="text-center text-[11px] font-bold tracking-widest my-0.5">
                                    OR
                                  </div>
                                  <div className="text-[13.5px]">
                                    {formatMathText(q.orOption)}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-2 border-t border-gray-400 text-center text-[11px] font-sans font-semibold tracking-widest uppercase text-gray-700">
                  *** End of {docType} ***
                </div>

                {includeAnswerKey && (
                  <div className="answer-key-block mt-8 pt-4 border-t-2 border-dashed border-black">
                    <h3 className="text-center text-sm font-bold uppercase tracking-wider mb-3">
                      {instituteName} — Answer Key &amp; Marking Scheme
                    </h3>
                    <div className="space-y-3 text-xs">
                      {paperData.sections?.map((sec, sIdx) => (
                        <div key={sIdx}>
                          <p className="font-bold underline mb-1">
                            {sec.sectionName}
                          </p>
                          <div className="space-y-1 pl-2">
                            {sec.questions?.map((q, qIdx) => (
                              <div key={qIdx} className="question-block">
                                <span className="font-bold">{q.qNo}:</span>{" "}
                                <span>{formatMathText(q.answerOrHint)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}