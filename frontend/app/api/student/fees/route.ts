import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Please log in to view your fees.",
        },
        { status: 401 }
      );
    }

    if (user.role !== "STUDENT") {
      return NextResponse.json(
        {
          success: false,
          message: "Student access required.",
        },
        { status: 403 }
      );
    }

    if (user.status !== "ACTIVE") {
      return NextResponse.json(
        {
          success: false,
          message: "Your account is inactive.",
        },
        { status: 403 }
      );
    }

    const student = await prisma.studentProfile.findUnique({
      where: { userId: user.id },
      select: { id: true },
    });

    if (!student) {
      return NextResponse.json(
        {
          success: false,
          configured: false,
          message: "Student profile not found.",
          fees: [],
          totals: {
            totalFee: 0,
            paid: 0,
            balance: 0,
          },
        },
        { status: 404 }
      );
    }

    const records = await prisma.fee.findMany({
      where: {
        studentId: student.id,
      },
      orderBy: {
        createdAt: "desc",
      },
      include: {
        payments: {
          orderBy: {
            paidAt: "desc",
          },
        },
      },
    });

    const fees = records.map((fee) => {
      const totalAmount = Number(fee.totalAmount);
      const paidAmount = Number(fee.paidAmount);
      const balance = Math.max(0, totalAmount - paidAmount);

      let status = fee.status;

      if (paidAmount >= totalAmount) {
        status = "PAID";
      } else if (paidAmount > 0) {
        status = "PARTIAL";
      } else if (
        fee.dueDate &&
        fee.dueDate.getTime() < Date.now() &&
        fee.status !== "CANCELLED"
      ) {
        status = "OVERDUE";
      }

      return {
        id: fee.id,
        title: fee.title,
        notes: fee.notes,
        description: fee.notes,
        totalAmount,
        paidAmount,
        balance,
        dueDate: fee.dueDate,
        status,
        createdAt: fee.createdAt,
        updatedAt: fee.updatedAt,
        payments: fee.payments.map((payment) => ({
          id: payment.id,
          amount: Number(payment.amount),
          paidAt: payment.paidAt,
          method: payment.method,
          transactionRef: payment.transactionRef,
          receiptUrl: payment.receiptUrl,
        })),
      };
    });

    const totals = {
      totalFee: fees.reduce(
        (sum, fee) => sum + fee.totalAmount,
        0
      ),
      paid: fees.reduce(
        (sum, fee) => sum + fee.paidAmount,
        0
      ),
      balance: fees.reduce(
        (sum, fee) => sum + fee.balance,
        0
      ),
    };

    return NextResponse.json(
      {
        success: true,
        configured: true,
        fees,
        totals,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("GET student fees error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load your fee records.",
        configured: false,
        fees: [],
        totals: {
          totalFee: 0,
          paid: 0,
          balance: 0,
        },
      },
      { status: 500 }
    );
  }
}