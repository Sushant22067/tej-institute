import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const email = String(body.email ?? "").trim();
    const school = String(body.school ?? "").trim();
    const dob = String(body.dob ?? "").trim();
    const board = String(body.board ?? "").trim();
    const guardian = String(body.guardian ?? "").trim();

    const parentMobile = String(body.parentMobile ?? "").trim();
    const preferredStream = String(body.preferredStream ?? "").trim();
    const city = String(body.city ?? "").trim();
    const area = String(body.area ?? "").trim();
    const address = String(body.address ?? "").trim();

    if (
      !name ||
      !phone ||
      !school ||
      !dob ||
      !board ||
      !guardian ||
      !parentMobile ||
      !preferredStream ||
      !city ||
      !area ||
      !address
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete all required registration fields.",
        },
        { status: 400 }
      );
    }

    if (
      name.length > 120 ||
      phone.length > 25 ||
      email.length > 254 ||
      school.length > 200 ||
      guardian.length > 120 ||
      parentMobile.length > 10 ||
      city.length > 100 ||
      area.length > 150 ||
      address.length > 500
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "One or more fields exceed the allowed length.",
        },
        { status: 400 }
      );
    }

    if (!/^[0-9+\-()\s]{7,25}$/.test(phone)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid student phone number.",
        },
        { status: 400 }
      );
    }

    if (!/^[6-9]\d{9}$/.test(parentMobile)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid 10-digit parent mobile number.",
        },
        { status: 400 }
      );
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(dob) ||
      Number.isNaN(Date.parse(`${dob}T00:00:00.000Z`)) ||
      new Date(`${dob}T00:00:00.000Z`).toISOString().slice(0, 10) !== dob
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid date of birth.",
        },
        { status: 400 }
      );
    }

    if (new Date(`${dob}T00:00:00.000Z`).getTime() > Date.now()) {
      return NextResponse.json(
        {
          success: false,
          message: "Date of birth cannot be in the future.",
        },
        { status: 400 }
      );
    }

    const validStreams = [
      "Science",
      "Commerce",
      "Arts/Humanities",
      "Undecided",
    ];

    if (!validStreams.includes(preferredStream)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a valid preferred stream.",
        },
        { status: 400 }
      );
    }

    const notes = [
      "Registration Source: TEJ Career Aptitude & Stream Guidance Test",
      `School: ${school}`,
      `Date of birth: ${dob}`,
      `Board: ${board}`,
      "Class: 10",
      `Email: ${email || "Not provided"}`,
      `Parent / guardian: ${guardian}`,
      `Parent / guardian mobile: ${parentMobile}`,
      `Preferred stream: ${preferredStream}`,
      `City: ${city}`,
      `Area: ${area}`,
      `Residential address: ${address}`,
    ].join("\n");

    const enquiry = await prisma.enquiry.create({
      data: {
        name,
        phone,
        currentClass: "10",
        target: "TEJ-CASGT Aptitude Test",
        notes,
      },
      select: {
        id: true,
        name: true,
        phone: true,
        currentClass: true,
        target: true,
        status: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration completed successfully.",
        registrationId: enquiry.id,
        candidateName: enquiry.name,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("CASGT registration error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to register at this time. Please try again.",
      },
      { status: 500 }
    );
  }
}
