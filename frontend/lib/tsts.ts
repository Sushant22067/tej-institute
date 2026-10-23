import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import nodemailer from "nodemailer";
import type { TSTSRegistration } from "@prisma/client";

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

export async function createTSTSAdmitCard(
  student: TSTSRegistration,
) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);

  const navy = rgb(0.04, 0.15, 0.32);
  const blue = rgb(0.10, 0.32, 0.62);
  const gold = rgb(0.82, 0.63, 0.25);
  const grey = rgb(0.35, 0.40, 0.47);
  const light = rgb(0.94, 0.96, 0.98);

  page.drawRectangle({
    x: 0, y: 0, width: 595.28, height: 841.89,
    color: rgb(1, 1, 1),
  });

  page.drawRectangle({
    x: 0, y: 700, width: 595.28, height: 141.89,
    color: navy,
  });

  page.drawRectangle({
    x: 0, y: 696, width: 595.28, height: 4,
    color: gold,
  });

  try {
    const logoPath = path.join(
      process.cwd(),
      "public",
      "images",
      "logo.png",
    );

    const logoBytes = await readFile(logoPath);
    const logo = await pdf.embedPng(logoBytes);
    const dimensions = logo.scale(1);

    const scale = Math.min(
      76 / dimensions.width,
      76 / dimensions.height,
    );

    page.drawImage(logo, {
      x: 35,
      y: 748,
      width: dimensions.width * scale,
      height: dimensions.height * scale,
    });
  } catch (error) {
    // Text branding remains available if the image is missing.
    console.error("Unable to embed TEJ Institute logo:", error);
  }

  page.drawText("TEJ INSTITUTE", {
    x: 125, y: 790, size: 24, font: bold, color: rgb(1, 1, 1),
  });

  page.drawText("TSTS SCHOLARSHIP EXAMINATION", {
    x: 125, y: 763, size: 12, font: bold, color: gold,
  });

  page.drawText("OFFICIAL STUDENT ADMIT CARD", {
    x: 125, y: 741, size: 9, font: regular, color: rgb(1, 1, 1),
  });

  page.drawRectangle({
    x: 35, y: 641, width: 525, height: 39, color: light,
  });

  page.drawText("REGISTRATION NUMBER", {
    x: 47, y: 665, size: 8, font: regular, color: grey,
  });

  page.drawText(student.registrationNo, {
    x: 47, y: 648, size: 13, font: bold, color: blue,
  });

  const fields: [string, string][] = [
    ["STUDENT NAME", student.studentName],
    ["DATE OF BIRTH", student.dateOfBirth.toLocaleDateString("en-IN", { timeZone: "UTC" })],
    ["GENDER", student.gender],
    ["CURRENT STANDARD", `Standard ${student.currentClass}`],
    ["SCHOOL", student.schoolName],
    ["SCHOOL BOARD", student.schoolBoard || "Not provided"],
    ["STUDENT EMAIL", student.studentEmail],
    ["STUDENT PHONE", student.studentPhone],
    ["PARENT / GUARDIAN", student.parentName],
    ["PARENT CONTACT", student.parentPhone],
    ["CITY", student.city],
    ["ADDRESS", student.address],
  ];

  let y = 615;

  for (const [label, value] of fields) {
    page.drawText(label, {
      x: 45, y, size: 7.5, font: regular, color: grey,
    });

    const safeValue = value.length > 72
      ? `${value.slice(0, 69)}...`
      : value;

    page.drawText(safeValue, {
      x: 45, y: y - 15, size: 10, font: bold, color: navy,
    });

    page.drawLine({
      start: { x: 45, y: y - 21 },
      end: { x: 550, y: y - 21 },
      thickness: 0.5,
      color: light,
    });

    y -= 40;
  }

  page.drawRectangle({
    x: 35, y: 120, width: 525, height: 86, color: light,
  });

  const examDetails = [
    `Examination: ${process.env.TSTS_EXAM_NAME || "TSTS Scholarship Examination"}`,
    `Date: ${process.env.TSTS_EXAM_DATE || "To be announced"}`,
    `Time: ${process.env.TSTS_EXAM_TIME || "To be announced"}`,
    `Venue: ${process.env.TSTS_EXAM_VENUE || "To be announced"}`,
  ];

  examDetails.forEach((text, index) => {
    page.drawText(text, {
      x: 47,
      y: 186 - index * 17,
      size: 9,
      font: index === 0 ? bold : regular,
      color: navy,
      maxWidth: 495,
    });
  });

  page.drawText("EXAMINATION INSTRUCTIONS", {
    x: 45, y: 96, size: 9, font: bold, color: navy,
  });

  page.drawText(
    process.env.TSTS_EXAM_INSTRUCTIONS ||
      "Carry your admit card and required stationery.",
    {
      x: 45, y: 78, size: 8, font: regular, color: grey,
      maxWidth: 505,
    },
  );

  page.drawText("TEJ INSTITUTE | Official TSTS Registration", {
    x: 45, y: 32, size: 8, font: bold, color: blue,
  });

  page.drawText("This document was generated electronically.", {
    x: 45, y: 18, size: 7, font: regular, color: grey,
  });

  return Buffer.from(await pdf.save());
}

export async function emailTSTSAdmitCard(
  student: TSTSRegistration,
  pdfBuffer: Buffer,
) {
  const senderEmail =
    process.env.TSTS_FROM_EMAIL || process.env.SMTP_USER;

  if (!senderEmail) {
    throw new Error("TSTS sender email is not configured.");
  }

  const senderName = process.env.TSTS_FROM_NAME || "TEJ Institute";

  await createMailer().sendMail({
    from: `"${senderName}" <${senderEmail}>`,
    to: student.studentEmail,
    subject: `Your TSTS Admit Card - ${student.registrationNo}`,
    text: [
      `Dear ${student.studentName},`,
      "",
      "Your TEJ Institute TSTS registration has been received.",
      `Registration number: ${student.registrationNo}`,
      "Your official admit card is attached as a PDF.",
      "",
      "Regards,",
      "TEJ Institute",
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#172033">
        <div style="background:#0b2652;padding:24px;text-align:center;color:white">
          <h1 style="margin:0">TEJ INSTITUTE</h1>
          <p style="color:#e8c66c">TSTS Scholarship Examination</p>
        </div>
        <div style="padding:24px;border:1px solid #e2e8f0">
          <h2>Registration successful!</h2>
          <p>Dear ${escapeHtml(student.studentName)},</p>
          <p>Your registration has been received. Your official admit card is attached to this email as a PDF.</p>
          <p><strong>Registration number:</strong> ${escapeHtml(student.registrationNo)}</p>
          <p>Please check the examination details printed on the admit card.</p>
          <p>Regards,<br><strong>TEJ Institute</strong></p>
        </div>
      </div>
    `,
    attachments: [{
      filename: `TSTS-Admit-Card-${student.registrationNo}.pdf`,
      content: pdfBuffer,
      contentType: "application/pdf",
    }],
  });
}

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] || char);
}