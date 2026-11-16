-- CreateTable
CREATE TABLE "StudentFeedback" (
    "id" TEXT NOT NULL,
    "studentName" TEXT,
    "feedbackDate" TIMESTAMP(3) NOT NULL,
    "classCourse" TEXT NOT NULL,
    "batchTiming" TEXT NOT NULL,
    "ratings" JSONB NOT NULL,
    "appreciateMost" TEXT,
    "improvements" TEXT,
    "recommend" TEXT NOT NULL,
    "signature" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StudentFeedback_pkey" PRIMARY KEY ("id")
);
