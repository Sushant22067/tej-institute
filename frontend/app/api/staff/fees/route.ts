import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isStaff(role: string) {
  return role === "ADMIN" || role === "FACULTY";
}

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, message },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    }
  );
}

async function authorizeStaff() {
  const user = await getCurrentUser();

  if (!user) {
    return {
      error: errorResponse("Authentication required.", 401),
    };
  }

  if (!isStaff(user.role)) {
    return {
      error: errorResponse("Staff access required.", 403),
    };
  }

  if (user.status !== "ACTIVE") {
    return {
      error: errorResponse("Your account is inactive.", 403),
    };
  }

  return { user };
}

function parseAmount(value: unknown): number {
  if (value === "" || value === null || value === undefined) {
    return NaN;
  }

  const amount = Number(value);
  return Number.isFinite(amount) ? amount : NaN;
}

function parseDate(value: unknown): Date | null | undefined {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    return undefined;
  }

  const dateText = value.slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return undefined;
  }

  const date = new Date(`${dateText}T12:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== dateText
  ) {
    return undefined;
  }

  return date;
}

function calculateStatus(
  totalAmount: number,
  paidAmount: number,
  dueDate: Date | null
): "PENDING" | "PARTIAL" | "PAID" | "OVERDUE" {
  if (paidAmount >= totalAmount) return "PAID";
  if (paidAmount > 0) return "PARTIAL";

  if (dueDate && dueDate.getTime() < Date.now()) {
    return "OVERDUE";
  }

  return "PENDING";
}

// GET /api/staff/fees
export async function GET() {
  try {
    const auth = await authorizeStaff();
    if (auth.error) return auth.error;

    const [fees, students] = await Promise.all([
      prisma.fee.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          student: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  mobile: true,
                  email: true,
                  status: true,
                },
              },
              enrollments: {
                where: { status: "ACTIVE" },
                include: {
                  batch: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
          payments: {
            orderBy: { paidAt: "desc" },
          },
        },
      }),

      prisma.studentProfile.findMany({
        where: {
          user: { status: "ACTIVE" },
        },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          studentCode: true,
          user: {
            select: {
              name: true,
              mobile: true,
              status: true,
            },
          },
          enrollments: {
            where: { status: "ACTIVE" },
            select: {
              batch: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      }),
    ]);

    const normalizedFees = fees.map((fee) => {
      const totalAmount = Number(fee.totalAmount);
      const paidAmount = Number(fee.paidAmount);

      return {
        ...fee,
        totalAmount,
        amount: totalAmount,
        paidAmount,
        balance: Math.max(0, totalAmount - paidAmount),
        payments: fee.payments.map((payment) => ({
          ...payment,
          amount: Number(payment.amount),
          transactionRef: payment.transactionRef,
        })),
      };
    });

    return NextResponse.json(
      {
        success: true,
        fees: normalizedFees,
        students,
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("GET staff fees error:", error);

    return errorResponse("Unable to load fee records.", 500);
  }
}

// POST /api/staff/fees
// Actions: create, payment
export async function POST(request: NextRequest) {
  try {
    const auth = await authorizeStaff();
    if (auth.error) return auth.error;

    let body: Record<string, unknown>;

    try {
      body = await request.json();
    } catch {
      return errorResponse("Invalid JSON request body.", 400);
    }

    const action = String(body.action ?? "create");

    // Record a payment against an existing fee.
    if (action === "payment") {
      const feeId = String(body.feeId ?? "").trim();
      const amount = parseAmount(body.amount);
      const method = String(body.method ?? "").trim();
      const transactionRef = String(
        body.transactionRef ?? body.reference ?? ""
      ).trim();
      const notes = String(body.notes ?? "").trim();

      if (!feeId || !Number.isFinite(amount) || amount <= 0) {
        return errorResponse(
          "Provide a valid fee and payment amount.",
          400
        );
      }

      const result = await prisma.$transaction(async (tx) => {
        const fee = await tx.fee.findUnique({
          where: { id: feeId },
        });

        if (!fee) {
          return {
            error: "Fee record not found.",
            status: 404,
          };
        }

        if (fee.status === "CANCELLED") {
          return {
            error: "Cannot record a payment against a cancelled fee.",
            status: 400,
          };
        }

        const totalAmount = Number(fee.totalAmount);
        const paidSoFar = Number(fee.paidAmount);
        const balance = Math.max(0, totalAmount - paidSoFar);

        if (amount > balance + 0.001) {
          return {
            error: "Payment cannot exceed the outstanding balance.",
            status: 400,
          };
        }

        const newPaidAmount = paidSoFar + amount;

        const status = calculateStatus(
          totalAmount,
          newPaidAmount,
          fee.dueDate
        );

        const payment = await tx.feePayment.create({
          data: {
            feeId,
            amount: new Prisma.Decimal(amount),
            method: method || null,
            transactionRef: transactionRef || null,
            notes: notes || null,
          },
        });

        await tx.fee.update({
          where: { id: feeId },
          data: {
            paidAmount: new Prisma.Decimal(newPaidAmount),
            status,
          },
        });

        return {
          payment: {
            ...payment,
            amount: Number(payment.amount),
            transactionRef: payment.transactionRef,
          },
          paidAmount: newPaidAmount,
          balance: Math.max(0, totalAmount - newPaidAmount),
          status,
        };
      });

      if ("error" in result) {
        return errorResponse(result.error, result.status);
      }

      return NextResponse.json(
        {
          success: true,
          message: "Payment recorded successfully.",
          payment: result,
        },
        {
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    if (action !== "create") {
      return errorResponse("Unsupported action.", 400);
    }

    // Create a fee for a selected student.
    const studentId = String(body.studentId ?? "").trim();
    const title = String(body.title ?? "").trim();
    const notes = String(
      body.notes ?? body.description ?? ""
    ).trim();
    const totalAmount = parseAmount(
      body.totalAmount ?? body.amount
    );
    const dueDate = parseDate(body.dueDate);

    if (!studentId) {
      return errorResponse("Select a student.", 400);
    }

    if (!title) {
      return errorResponse("Fee title is required.", 400);
    }

    if (title.length > 120) {
      return errorResponse(
        "Fee title must be 120 characters or fewer.",
        400
      );
    }

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      return errorResponse("Enter a valid fee amount.", 400);
    }

    if (dueDate === undefined) {
      return errorResponse("Enter a valid due date.", 400);
    }

    const student = await prisma.studentProfile.findUnique({
      where: { id: studentId },
      select: {
        id: true,
        user: {
          select: {
            status: true,
          },
        },
      },
    });

    if (!student || student.user.status !== "ACTIVE") {
      return errorResponse(
        "Selected student was not found or is inactive.",
        404
      );
    }

    const status = calculateStatus(totalAmount, 0, dueDate);

    const fee = await prisma.fee.create({
      data: {
        studentId: student.id,
        title,
        totalAmount: new Prisma.Decimal(totalAmount),
        paidAmount: new Prisma.Decimal(0),
        notes: notes || null,
        dueDate,
        status,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Fee record created successfully.",
        fee: {
          ...fee,
          totalAmount: Number(fee.totalAmount),
          amount: Number(fee.totalAmount),
          paidAmount: Number(fee.paidAmount),
          balance: Number(fee.totalAmount),
        },
      },
      {
        status: 201,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("POST staff fees error:", error);

    return errorResponse("Unable to save the fee record.", 500);
  }
}