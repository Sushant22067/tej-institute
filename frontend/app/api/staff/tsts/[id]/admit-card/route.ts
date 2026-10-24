import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTSTSStaff } from "@/lib/tsts-auth";
import { createTSTSAdmitCard, emailTSTSAdmitCard } from "@/lib/tsts";
import { ensureTSTSRollNumber } from "@/lib/tsts-roll-number";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;
  const { id } = await context.params;
  try {
    const registration = await ensureTSTSRollNumber(id);
    const pdf = await createTSTSAdmitCard(registration);
    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="TSTS-Admit-Card-${registration.rollNumber}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("TSTS PDF generation failed:", error);
    return NextResponse.json({ success: false, message: "Unable to generate the admit card." }, { status: 404 });
  }
}

export async function POST(_request: Request, context: Context) {
  const auth = await requireTSTSStaff();
  if (auth.response) return auth.response;
  const { id } = await context.params;
  try {
    const registration = await ensureTSTSRollNumber(id);
    const pdf = await createTSTSAdmitCard(registration);
    await emailTSTSAdmitCard(registration, pdf);
    await prisma.tSTSRegistration.update({ where: { id }, data: { emailSent: true, emailSentAt: new Date() } });
    return NextResponse.json({ success: true, message: "Admit card emailed successfully." });
  } catch (error) {
    console.error("TSTS resend failed:", error);
    await prisma.tSTSRegistration.update({ where: { id }, data: { emailSent: false } }).catch(() => undefined);
    return NextResponse.json({ success: false, message: "Email delivery failed. Check the Hostinger SMTP settings." }, { status: 502 });
  }
}
