import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const currentClass = String(body.currentClass ?? "").trim();
    const course = String(body.course ?? "").trim();
    const target = String(body.target ?? "").trim();

    // Basic validation
    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your name.",
        },
        { status: 400 }
      );
    }

    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid 10-digit mobile number.",
        },
        { status: 400 }
      );
    }

    if (!currentClass) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select your current class.",
        },
        { status: 400 }
      );
    }

    if (!course) {
      return NextResponse.json(
        {
          success: false,
          message: "Please select a course.",
        },
        { status: 400 }
      );
    }

    // Save enquiry
    const enquiry = await prisma.enquiry.create({
      data: {
        name,
        phone,
        currentClass,
        course,
        target: target || null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Your enquiry has been received.",
      enquiryId: enquiry.id,
    });
  } catch (error) {
    console.error("Enquiry creation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit enquiry right now.",
      },
      { status: 500 }
    );
  }
}
export async function GET() {
  try {
    const enquiries = await prisma.enquiry.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    console.error("Enquiry fetch error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch enquiries.",
      },
      { status: 500 }
    );
  }
}