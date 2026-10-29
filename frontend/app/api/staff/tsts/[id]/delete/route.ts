
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }> | { id: string };
};

export async function DELETE(
  _request: Request,
  context: RouteContext,
) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;

  const { id } = await context.params;

  if (!id?.trim()) {
    return NextResponse.json(
      { success: false, message: "Registration ID is required." },
      { status: 400 },
    );
  }

  try {
    const registration = await prisma.tSTSRegistration.findUnique({
      where: { id },
      select: {
        id: true,
        registrationNo: true,
      },
    });

    if (!registration) {
      return NextResponse.json(
        { success: false, message: "Registration not found." },
        { status: 404 },
      );
    }

    await prisma.tSTSRegistration.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: `Registration ${registration.registrationNo} deleted successfully.`,
    });
  } catch (error) {
    console.error("TSTS registration deletion failed:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to delete this registration. It may be linked to other records.",
      },
      { status: 500 },
    );
  }
}
