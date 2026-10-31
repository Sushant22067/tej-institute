
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import {
  createTSTSAdmitCard,
  emailTSTSAdmitCard,
} from "@/lib/tsts";
import { createTSTSRegistrationWithRollNumber } from "@/lib/tsts-roll-number";

export const runtime = "nodejs";

const text = (v: unknown) =>
  typeof v === "string" ? v.trim() : "";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^[0-9+\-\s()]{8,20}$/;

function parseDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    return null;
  }

  return date;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const studentName = text(body.studentName);
    const dateOfBirth = text(body.dateOfBirth);
    const examDate = text(body.examDate);
    const gender = text(body.gender);
    const currentClass = text(body.currentClass);
    const schoolName = text(body.schoolName);
    const schoolBoard = text(body.schoolBoard);
    const studentEmail = text(body.studentEmail).toLowerCase();
    const studentPhone = text(body.studentPhone);
    const parentName = text(body.parentName);
    const parentPhone = text(body.parentPhone);
    const address = text(body.address);
    const city = text(body.city);
    const consent = body.guardianConsent === true;
    const percentageInput = text(body.previousPercentage);

    if (
      !studentName ||
      !dateOfBirth ||
      !examDate ||
      !gender ||
      !currentClass ||
      !schoolName ||
      !studentEmail ||
      !studentPhone ||
      !parentName ||
      !parentPhone ||
      !address ||
      !city
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Complete all required fields.",
        },
        { status: 400 }
      );
    }

    if (
      studentName.length > 100 ||
      schoolName.length > 150 ||
      address.length > 500 ||
      city.length > 100 ||
      parentName.length > 100 ||
      studentEmail.length > 254
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "One or more fields exceed the allowed length.",
        },
        { status: 400 }
      );
    }

    if (!emailRegex.test(studentEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid email address.",
        },
        { status: 400 }
      );
    }

    if (
      !phoneRegex.test(studentPhone) ||
      !phoneRegex.test(parentPhone)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter valid contact numbers.",
        },
        { status: 400 }
      );
    }

    if (
      !["Male", "Female", "Other", "Prefer not to say"].includes(
        gender
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Select a valid gender option.",
        },
        { status: 400 }
      );
    }

    if (
      !Array.from({ length: 10 }, (_, i) =>
        String(i + 1)
      ).includes(currentClass)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Select a class from Standard 1 to 10.",
        },
        { status: 400 }
      );
    }

    if (!consent) {
      return NextResponse.json(
        {
          success: false,
          message: "Parent or guardian consent is required.",
        },
        { status: 400 }
      );
    }

    // Validate date of birth
    const dob = parseDate(dateOfBirth);

    if (!dob || dob > new Date()) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid date of birth.",
        },
        { status: 400 }
      );
    }

    // Validate examination date
    const examinationDate = parseDate(examDate);

    if (!examinationDate) {
      return NextResponse.json(
        {
          success: false,
          message: "Enter a valid date of examination.",
        },
        { status: 400 }
      );
    }

    let previousPercentage: number | null = null;

    if (percentageInput) {
      previousPercentage = Number(percentageInput);

      if (
        !Number.isFinite(previousPercentage) ||
        previousPercentage < 0 ||
        previousPercentage > 100
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Previous percentage must be from 0 to 100.",
          },
          { status: 400 }
        );
      }
    }

    // Create registration with examination date
    const registration =
      await createTSTSRegistrationWithRollNumber({
        registrationNo: `TSTS-${new Date().getFullYear()}-${randomUUID()
          .replace(/-/g, "")
          .slice(0, 8)
          .toUpperCase()}`,

        studentName,
        dateOfBirth: dob,
        examDate: examinationDate,
        gender,
        currentClass,
        schoolName,
        schoolBoard: schoolBoard || null,
        previousPercentage,
        studentEmail,
        studentPhone,
        parentName,
        parentPhone,
        address,
        city,
        guardianConsent: consent,
      });

    try {
      const pdf = await createTSTSAdmitCard(registration);

      await emailTSTSAdmitCard(registration, pdf);

      await prisma.tSTSRegistration.update({
        where: { id: registration.id },
        data: {
          emailSent: true,
          emailSentAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        registrationNo: registration.registrationNo,
        rollNumber: registration.rollNumber,
        message:
          "Registration successful. Your admit card has been emailed.",
      });
    } catch (mailError) {
      console.error(
        "TSTS admit card email failed:",
        mailError
      );

      return NextResponse.json({
        success: true,
        registrationNo: registration.registrationNo,
        rollNumber: registration.rollNumber,
        emailSent: false,
        message:
          "Registration saved, but email delivery failed. Contact the institute with your registration number.",
      });
    }
  } catch (error) {
    console.error("TSTS registration failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to register at this time.",
      },
      { status: 500 }
    );
  }
}
