import {
  requireStudent,
  errorResponse,
  NextResponse,
} from "../_lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireStudent();

    if ("response" in auth) {
      return auth.response;
    }

    return NextResponse.json({
      success: true,
      configured: false,

      message:
        "Fee records are not configured in the current database schema.",

      fees: [],

      totals: {
        totalFee: null,
        paid: null,
        balance: null,
      },
    });
  } catch (error) {
    return errorResponse(
      "Unable to load fee information.",
      error
    );
  }
}