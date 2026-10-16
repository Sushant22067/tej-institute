import {
  requireStudent,
  errorResponse,
  prisma,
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

    const announcements =
      await prisma.newsEvent.findMany({
        where: {
          published: true,
          category: "ANNOUNCEMENT",
        },

        orderBy: [
          { displayOrder: "asc" },
          { createdAt: "desc" },
        ],

        select: {
          id: true,
          title: true,
          description: true,
          imageUrl: true,
          eventDate: true,
          createdAt: true,
        },
      });

    return NextResponse.json({
      success: true,
      announcements,
    });
  } catch (error) {
    return errorResponse(
      "Unable to load announcements.",
      error
    );
  }
}