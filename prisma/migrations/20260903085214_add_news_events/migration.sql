-- CreateEnum
CREATE TYPE "NewsEventCategory" AS ENUM ('NEWS', 'EVENT', 'ANNOUNCEMENT', 'ACHIEVEMENT', 'WORKSHOP', 'GALLERY');

-- CreateTable
CREATE TABLE "NewsEvent" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "category" "NewsEventCategory" NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "eventDate" TIMESTAMP(3),
    "published" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NewsEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NewsEvent_published_idx" ON "NewsEvent"("published");

-- CreateIndex
CREATE INDEX "NewsEvent_category_idx" ON "NewsEvent"("category");

-- CreateIndex
CREATE INDEX "NewsEvent_eventDate_idx" ON "NewsEvent"("eventDate");

-- CreateIndex
CREATE INDEX "NewsEvent_createdAt_idx" ON "NewsEvent"("createdAt");
