import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function staffUser() {
  const user = await getCurrentUser();

  if (
    !user ||
    (user.role !== "FACULTY" &&
      user.role !== "ADMIN")
  ) {
    return null;
  }

  return user;
}

export async function GET() {
  try {
    const user = await staffUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const enquiries = await prisma.enquiry.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        assignedTo: true,
      },
    });

    return NextResponse.json({
      success: true,
      enquiries,
    });
  } catch (error) {
    console.error("Enquiries GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load enquiries.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // STEP 2: Update existing TEJ Disha enquiry record with final assessment scores
    if (body.action === "COMPLETE_DISHA" && body.enquiryId) {
      const updated = await prisma.enquiry.update({
        where: {
          id: String(body.enquiryId),
        },
        data: {
          notes: body.notes || null,
        },
      });

      return NextResponse.json({
        success: true,
        enquiry: updated,
      });
    }

    // STEP 1: Save all candidate, academic, parent & residential fields on registration
    const fullName = String(body.fullName || body.name || "").trim();
    const phone = String(body.phone || "").trim();

    if (!fullName || !phone) {
      return NextResponse.json(
        {
          success: false,
          message: "Student name and 10-digit mobile number are required.",
        },
        { status: 400 }
      );
    }

    const clean = (val: unknown) => {
      const str = String(val ?? "").trim();
      return str.length > 0 ? str : null;
    };

    // Inspect Enquiry model columns in Prisma DMMF so every matching field is saved safely
    const enquiryModel = Prisma.dmmf.datamodel.models.find(
      (m) => m.name === "Enquiry"
    );
    const validFields = new Set(
      enquiryModel ? enquiryModel.fields.map((f) => f.name) : []
    );

    const candidateFields: Record<string, string | null> = {
      name: fullName,
      studentName: fullName,
      phone,
      mobile: phone,
      studentMobile: phone,
      email: clean(body.email),
      emailAddress: clean(body.email),
      dob: clean(body.dob),
      dateOfBirth: clean(body.dob),
      currentClass: clean(body.currentClass),
      className: clean(body.currentClass),
      schoolBoard: clean(body.schoolBoard),
      board: clean(body.schoolBoard),
      schoolName: clean(body.schoolName),
      school: clean(body.schoolName),
      course: clean(body.course) || "TEJ Disha — Class 10 Career Assessment",
      target: clean(body.assessmentTarget),
      assessmentTarget: clean(body.assessmentTarget),
      examTarget: clean(body.assessmentTarget),
      parentName: clean(body.parentName),
      guardianName: clean(body.parentName),
      parentPhone: clean(body.parentPhone),
      guardianPhone: clean(body.parentPhone),
      parentMobile: clean(body.parentPhone),
      preferredStream: clean(body.preferredStream),
      stream: clean(body.preferredStream),
      city: clean(body.city),
      area: clean(body.area),
      locality: clean(body.area),
      address: clean(body.address),
      residentialAddress: clean(body.address),
      fullAddress: clean(body.address),
      source: "TEJ_DISHA",
    };

    const formattedNotes = [
      `[TEJ DISHA REGISTRATION]`,
      `Seat No: ${body.seatNo || "N/A"}`,
      `Email: ${body.email || "—"}`,
      `DOB: ${body.dob || "—"}`,
      `Class: ${body.currentClass || "—"} | Board: ${body.schoolBoard || "—"}`,
      `School: ${body.schoolName || "—"}`,
      `Target: ${body.assessmentTarget || "—"}`,
      `Parent/Guardian: ${body.parentName || "—"} (${body.parentPhone || "—"})`,
      `Preferred Stream: ${body.preferredStream || "—"}`,
      `Location: ${body.area || "—"}, ${body.city || "—"}`,
      `Address: ${body.address || "—"}`,
      `Status: Registered (In Progress)`,
    ].join(" | ");

    // Build payload containing only columns that actually exist on your Enquiry model
    const dataToCreate: Record<string, unknown> = {};
    if (validFields.size > 0) {
      for (const [key, value] of Object.entries(candidateFields)) {
        if (validFields.has(key) && value !== null) {
          dataToCreate[key] = value;
        }
      }
      if (validFields.has("notes")) {
        dataToCreate.notes = formattedNotes;
      }
    } else {
      // Fallback if DMMF is unavailable at runtime
      Object.assign(dataToCreate, {
        name: fullName,
        phone,
        email: clean(body.email),
        dob: clean(body.dob),
        currentClass: clean(body.currentClass),
        schoolBoard: clean(body.schoolBoard),
        schoolName: clean(body.schoolName),
        course: clean(body.course) || "TEJ Disha — Class 10 Career Assessment",
        target: clean(body.assessmentTarget),
        parentName: clean(body.parentName),
        parentPhone: clean(body.parentPhone),
        preferredStream: clean(body.preferredStream),
        city: clean(body.city),
        area: clean(body.area),
        address: clean(body.address),
        notes: formattedNotes,
      });
    }

    const enquiry = await prisma.enquiry.create({
      data: dataToCreate as Prisma.EnquiryCreateInput,
    });

    return NextResponse.json(
      {
        success: true,
        enquiryId: enquiry.id,
        enquiry,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enquiry POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to save registration details.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await staffUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Staff access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    if (!body.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Enquiry ID is required.",
        },
        { status: 400 }
      );
    }

    const enquiry = await prisma.enquiry.update({
      where: {
        id: String(body.id),
      },

      data: {
        ...(body.status
          ? { status: body.status }
          : {}),

        ...(body.notes !== undefined
          ? { notes: body.notes || null }
          : {}),

        ...(body.assignedToId !== undefined
          ? {
              assignedToId:
                body.assignedToId || null,
            }
          : {}),
      },
    });

    return NextResponse.json({
      success: true,
      enquiry,
    });
  } catch (error) {
    console.error("Enquiry PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update enquiry.",
      },
      { status: 500 }
    );
  }
}