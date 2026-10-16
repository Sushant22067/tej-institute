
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
    { status }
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

  // Use midday UTC to avoid timezone shifting a selected calendar date.
  const date = new Date(`${value.slice(0, 10)}T12:00:00.000Z`);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value.slice(0, 10)) ||
    Number.isNaN(date.getTime())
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
// Returns fee records and active students for the staff page.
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
      const paidAmount = fee.payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
      );

      const totalAmount = Number(fee.totalAmount);

      return {
        ...fee,

        // Keep "amount" for compatibility with the existing staff page.
        amount: totalAmount,
        totalAmount,
        paidAmount,
        balance: Math.max(0, totalAmount - paidAmount),
      };
    });

    return NextResponse.json({
      success: true,
      fees: normalizedFees,
      students,
    });
  } catch (error) {
    console.error("GET staff fees error:", error);

    return errorResponse("Unable to load fee records.", 500);
  }
}

// POST /api/staff/fees
// Supports action="create" and action="payment".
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

    // --------------------------------------------------
    // Record a payment against an existing fee.
    // --------------------------------------------------
    if (action === "payment") {
      const feeId = String(body.feeId ?? "").trim();
      const amount = parseAmount(body.amount);
      const method = String(body.method ?? "").trim();
      const reference = String(body.reference ?? "").trim();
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
          include: { payments: true },
        });

        if (!fee) {
          return { error: "Fee record not found.", status: 404 };
        }

        const paidSoFar = fee.payments.reduce(
          (sum, payment) => sum + Number(payment.amount),
          0
        );

        const totalAmount = Number(fee.totalAmount);
        const balance = Math.max(0, totalAmount - paidSoFar);

        if (amount > balance + 0.001) {
          return {
            error: "Payment cannot exceed the outstanding balance.",
            status: 400,
          };
        }

        await tx.feePayment.create({
          data: {
            feeId,
            amount: new Prisma.Decimal(amount),
            method: method || null,
            reference: reference || null,
            notes: notes || null,
          },
        });

        const newPaidAmount = paidSoFar + amount;

        const status = calculateStatus(
          totalAmount,
          newPaidAmount,
          fee.dueDate
        );

        await tx.fee.update({
          where: { id: feeId },
          data: { status },
        });

        return {
          success: true,
          paidAmount: newPaidAmount,
          balance: Math.max(0, totalAmount - newPaidAmount),
          status,
        };
      });

      if ("error" in result) {
        return errorResponse(result.error, result.status);
      }

      return NextResponse.json({
        success: true,
        message: "Payment recorded successfully.",
        payment: result,
      });
    }

    // --------------------------------------------------
    // Create a fee record.
    // --------------------------------------------------
    if (action !== "create") {
      return errorResponse("Unsupported action.", 400);
    }

    const studentId = String(body.studentId ?? "").trim();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const amount = parseAmount(body.amount);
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

    if (!Number.isFinite(amount) || amount <= 0) {
      return errorResponse("Enter a valid fee amount.", 400);
    }

    if (dueDate === undefined) {
      return errorResponse("Enter a valid due date.", 400);
    }

    const student = await prisma.studentProfile.findUnique({
      where: { id: studentId },
      select: { id: true },
    });

    if (!student) {
      return errorResponse("Student not found.", 404);
    }

    const fee = await prisma.fee.create({
      data: {
        studentId,
        title,
        description: description || null,

        // IMPORTANT: your Prisma Fee model requires totalAmount.
        totalAmount: new Prisma.Decimal(amount),

        dueDate,
        status: calculateStatus(amount, 0, dueDate ?? null),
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
          paidAmount: 0,
          balance: Number(fee.totalAmount),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST staff fees error:", error);

    return errorResponse("Unable to save the fee record.", 500);
  }
}
