
import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import nodemailer from "nodemailer";
import type { TSTSRegistration } from "@prisma/client";

const EXAM_NAME = "TEJ Scholarship Cum Talent Search Exam";
const SLOGAN = "Awake Your Brilliance with TEJ";
const EXAM_MODE = "Offline";
const EXAM_CENTRE = "TEJ Institute Centre";

export function createMailer() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;

  if (!host || !user || !pass) {
    throw new Error("Hostinger SMTP is not configured.");
  }

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== "false",
    auth: { user, pass },
  });
}

function drawWrappedText(
  page: ReturnType<PDFDocument["addPage"]>,
  text: string,
  options: {
    x: number;
    y: number;
    maxWidth: number;
    size: number;
    font: any;
    color: ReturnType<typeof rgb>;
    lineHeight?: number;
  }
) {
  const { x, maxWidth, size, font, color } = options;
  const lineHeight = options.lineHeight ?? size + 3;
  const words = String(text || "—").split(/\s+/);

  let line = "";
  let y = options.y;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;

    if (font.widthOfTextAtSize(test, size) > maxWidth && line) {
      page.drawText(line, { x, y, size, font, color });
      y -= lineHeight;
      line = word;
    } else {
      line = test;
    }
  }

  if (line) {
    page.drawText(line, { x, y, size, font, color });
  }

  return y - lineHeight;
}

export async function createTSTSAdmitCard(student: TSTSRegistration) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);

  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);

  const navy = rgb(0.03, 0.27, 0.47);
  const blue = rgb(0.04, 0.56, 0.78);
  const grey = rgb(0.32, 0.37, 0.43);
  const light = rgb(0.93, 0.96, 0.98);
  const white = rgb(1, 1, 1);
  const gold = rgb(0.92, 0.75, 0.35);
  const border = rgb(0.84, 0.87, 0.9);

  // ==========================================================
  // PAGE BACKGROUND
  // ==========================================================

  page.drawRectangle({
    x: 0,
    y: 0,
    width: 595.28,
    height: 841.89,
    color: white,
  });

  page.drawRectangle({
    x: 24,
    y: 24,
    width: 547,
    height: 794,
    borderColor: border,
    borderWidth: 1,
  });

  // Header background
  page.drawRectangle({
    x: 25,
    y: 674,
    width: 545,
    height: 143,
    color: navy,
  });

  // Header accent line
  page.drawRectangle({
    x: 25,
    y: 669,
    width: 545,
    height: 5,
    color: blue,
  });

  // ==========================================================
  // HEADER: LOGO + PERFECTLY ALIGNED TEXT
  // ==========================================================

  const headerTextX = 139;
  const headerTextWidth = 410;

  // Logo and text are centred around approximately the same
  // vertical position. Logo remains contained in its own area.
  try {
    const logoPath = path.join(
      process.cwd(),
      "public",
      "images",
      "logo.png"
    );

    const logoBytes = await readFile(logoPath);
    const logo = await pdf.embedPng(logoBytes);

    const maxLogoWidth = 80;
    const maxLogoHeight = 80;

    const scale = Math.min(
      maxLogoWidth / logo.width,
      maxLogoHeight / logo.height
    );

    const logoWidth = logo.width * scale;
    const logoHeight = logo.height * scale;

    // Centre logo vertically in the header text block.
    const logoArea = {
      x: 41,
      y: 706,
      width: 84,
      height: 84,
    };

    page.drawImage(logo, {
      x: logoArea.x + (logoArea.width - logoWidth) / 2,
      y: logoArea.y + (logoArea.height - logoHeight) / 2,
      width: logoWidth,
      height: logoHeight,
    });
  } catch (error) {
    console.error("Unable to embed TEJ Institute logo:", error);
  }

  // All text lines use the same left alignment.
  // Spacing is deliberately consistent from top to bottom.

  page.drawText("TEJ INSTITUTE", {
    x: headerTextX,
    y: 779,
    size: 22,
    font: bold,
    color: white,
    maxWidth: headerTextWidth,
  });

  page.drawText("TEJ SCHOLARSHIP CUM TALENT SEARCH EXAM", {
    x: headerTextX,
    y: 753,
    size: 9.5,
    font: bold,
    color: gold,
    maxWidth: headerTextWidth,
  });

  page.drawText("ADMIT CARD", {
    x: headerTextX,
    y: 726,
    size: 22,
    font: bold,
    color: white,
    maxWidth: headerTextWidth,
  });

  page.drawText(SLOGAN, {
    x: headerTextX,
    y: 703,
    size: 10,
    font: regular,
    color: white,
    maxWidth: headerTextWidth,
  });

  // ==========================================================
  // REGISTRATION NUMBER AND STUDENT ROLL NUMBER
  // ==========================================================

  page.drawRectangle({
    x: 42,
    y: 615,
    width: 511,
    height: 43,
    color: light,
  });

  page.drawText("REGISTRATION NUMBER", {
    x: 52,
    y: 641,
    size: 7.5,
    font: regular,
    color: grey,
  });

  page.drawText(student.registrationNo, {
    x: 52,
    y: 624,
    size: 11,
    font: bold,
    color: navy,
  });

  page.drawText("STUDENT ROLL NUMBER", {
    x: 328,
    y: 641,
    size: 7.5,
    font: regular,
    color: grey,
  });

  page.drawText(student.rollNumber || "PENDING ASSIGNMENT", {
    x: 328,
    y: 624,
    size: 13,
    font: bold,
    color: blue,
  });

  // ==========================================================
  // STUDENT DETAILS
  // ==========================================================

  const details: [string, string][] = [
    ["Name of Student", student.studentName],
    ["Parent / Guardian Name", student.parentName],
    [
      "Date of Birth",
      student.dateOfBirth.toLocaleDateString("en-IN", {
        timeZone: "UTC",
      }),
    ],
    ["Gender", student.gender],
    ["Currently Studying Class", `Standard ${student.currentClass}`],
    ["School Name", student.schoolName],
    ["School Board", student.schoolBoard || "Not provided"],
    ["Student Contact", student.studentPhone],
    ["Parent / Guardian Contact", student.parentPhone],
  ];

  let y = 594;

  for (const [label, value] of details) {
    page.drawText(label, {
      x: 48,
      y,
      size: 8.5,
      font: regular,
      color: grey,
    });

    page.drawText(":", {
      x: 248,
      y,
      size: 9,
      font: regular,
      color: grey,
    });

    const safeValue =
      value.length > 58 ? `${value.slice(0, 55)}...` : value;

    page.drawText(safeValue, {
      x: 264,
      y,
      size: 9,
      font: bold,
      color: navy,
      maxWidth: 278,
    });

    page.drawLine({
      start: { x: 46, y: y - 8 },
      end: { x: 549, y: y - 8 },
      thickness: 0.45,
      color: light,
    });

    y -= 27;
  }

  // ==========================================================
  // EXAMINATION DETAILS
  // ==========================================================

  page.drawRectangle({
    x: 42,
    y: 270,
    width: 511,
    height: 75,
    color: light,
  });

  page.drawText("EXAMINATION DETAILS", {
    x: 53,
    y: 325,
    size: 10,
    font: bold,
    color: navy,
  });

  page.drawText(`Exam: ${EXAM_NAME}`, {
    x: 53,
    y: 306,
    size: 8.5,
    font: bold,
    color: navy,
    maxWidth: 485,
  });

  page.drawText(`Mode of Examination: ${EXAM_MODE}`, {
    x: 53,
    y: 288,
    size: 9,
    font: regular,
    color: navy,
  });

  page.drawText(`Examination Centre: ${EXAM_CENTRE}`, {
    x: 300,
    y: 288,
    size: 9,
    font: regular,
    color: navy,
  });

  page.drawText(
    `Date: ${process.env.TSTS_EXAM_DATE || "To be announced"}`,
    {
      x: 53,
      y: 275,
      size: 8.5,
      font: regular,
      color: navy,
    }
  );

  page.drawText(
    `Time: ${process.env.TSTS_EXAM_TIME || "To be announced"}`,
    {
      x: 300,
      y: 275,
      size: 8.5,
      font: regular,
      color: navy,
    }
  );

  // ==========================================================
  // SIGNATURES
  // ==========================================================

  page.drawLine({
    start: { x: 48, y: 222 },
    end: { x: 248, y: 222 },
    thickness: 0.8,
    color: grey,
  });

  page.drawLine({
    start: { x: 345, y: 222 },
    end: { x: 545, y: 222 },
    thickness: 0.8,
    color: grey,
  });

  page.drawText("Invigilator's Signature", {
    x: 85,
    y: 207,
    size: 8,
    font: regular,
    color: grey,
  });

  page.drawText("Student's Signature", {
    x: 393,
    y: 207,
    size: 8,
    font: regular,
    color: grey,
  });

  // ==========================================================
  // INSTRUCTIONS FOR STUDENTS
  // ==========================================================

  page.drawText("INSTRUCTIONS FOR STUDENTS", {
    x: 48,
    y: 174,
    size: 10,
    font: bold,
    color: navy,
  });

  const instructions = [
    "1. A valid admit card is required to enter the examination hall.",
    "2. Report to TEJ Institute Centre before the scheduled examination time.",
    "3. Bring permitted stationery and follow the invigilator's instructions.",
    "4. Mobile phones, calculators and other unauthorised devices are not permitted.",
    "5. Unfair means may result in disqualification from the examination.",
    "6. Contact TEJ Institute if any detail printed on this card is incorrect.",
  ];

  let instructionY = 156;

  for (const instruction of instructions) {
    instructionY = drawWrappedText(page, instruction, {
      x: 50,
      y: instructionY,
      maxWidth: 493,
      size: 7.6,
      font: regular,
      color: grey,
      lineHeight: 10,
    });

    instructionY -= 2;
  }

  // ==========================================================
  // FOOTER
  // ==========================================================

  page.drawRectangle({
    x: 42,
    y: 44,
    width: 511,
    height: 25,
    color: navy,
  });

  const sloganWidth = bold.widthOfTextAtSize(SLOGAN, 9);

  page.drawText(SLOGAN, {
    x: (595.28 - sloganWidth) / 2,
    y: 53,
    size: 9,
    font: bold,
    color: white,
  });

  const footerText = "TEJ INSTITUTE  |  Official TSTS Admit Card";
  const footerWidth = regular.widthOfTextAtSize(footerText, 7);

  page.drawText(footerText, {
    x: (595.28 - footerWidth) / 2,
    y: 32,
    size: 7,
    font: regular,
    color: grey,
  });

  return Buffer.from(await pdf.save());
}

// ============================================================
// EMAIL ADMIT CARD TO STUDENT AND BCC REGISTRATION EMAIL
// ============================================================

export async function emailTSTSAdmitCard(
  student: TSTSRegistration,
  pdfBuffer: Buffer
) {
  const senderEmail = process.env.TSTS_FROM_EMAIL || process.env.SMTP_USER;

  if (!senderEmail) {
    throw new Error("TSTS sender email is not configured.");
  }

  const senderName = process.env.TSTS_FROM_NAME || "TEJ Institute";

  const registrationEmail =
    process.env.TSTS_REGISTRATION_EMAIL ||
    "tsts.registration@tejinstitute.in";

  await createMailer().sendMail({
    from: `"${senderName}" <${senderEmail}>`,
    to: student.studentEmail,
    bcc: registrationEmail,
    subject: `Your TSTS Admit Card - ${student.registrationNo}`,

    text: [
      `Dear ${student.studentName},`,
      "",
      "Your registration for the TEJ Scholarship Cum Talent Search Exam has been received.",
      `Registration number: ${student.registrationNo}`,
      `Student roll number: ${student.rollNumber || "Pending assignment"}`,
      `Exam mode: ${EXAM_MODE}`,
      `Examination centre: ${EXAM_CENTRE}`,
      SLOGAN,
      "",
      "Your admit card is attached as a PDF.",
      "",
      "Regards,",
      "TEJ Institute",
    ].join("\n"),

    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#172033">
        <div style="background:#074779;padding:24px;text-align:center;color:white">
          <h1 style="margin:0">TEJ INSTITUTE</h1>
          <p style="margin:12px 0;color:#f0c66a;font-weight:bold">
            TEJ SCHOLARSHIP CUM TALENT SEARCH EXAM
          </p>
          <h2 style="margin:12px 0">ADMIT CARD</h2>
          <p style="margin:0">${escapeHtml(SLOGAN)}</p>
        </div>

        <div style="padding:24px;border:1px solid #e2e8f0">
          <p>Dear ${escapeHtml(student.studentName)},</p>

          <p>
            Your TSTS registration has been received.
            Your admit card is attached to this email.
          </p>

          <p>
            <b>Registration number:</b>
            ${escapeHtml(student.registrationNo)}
            <br/>

            <b>Student roll number:</b>
            ${escapeHtml(student.rollNumber || "Pending assignment")}
            <br/>

            <b>Mode:</b> ${EXAM_MODE}
            <br/>

            <b>Examination centre:</b> ${EXAM_CENTRE}
          </p>

          <p style="color:#074779;font-weight:bold">
            ${escapeHtml(SLOGAN)}
          </p>

          <p>
            Regards,<br/>
            <b>TEJ Institute</b>
          </p>
        </div>
      </div>
    `,

    attachments: [
      {
        filename: `TSTS-Admit-Card-${student.registrationNo}.pdf`,
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });
}

export function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char] || char
  );
}
