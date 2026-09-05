/*
  Warnings:

  - Added the required column `courseId` to the `Resource` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Resource" ADD COLUMN     "courseId" TEXT NOT NULL,
ADD COLUMN     "fileName" TEXT,
ADD COLUMN     "fileSize" INTEGER,
ADD COLUMN     "mimeType" TEXT,
ALTER COLUMN "accessLevel" SET DEFAULT 'ENROLLED_ONLY';

-- CreateIndex
CREATE INDEX "Assignment_dueDate_idx" ON "Assignment"("dueDate");

-- CreateIndex
CREATE INDEX "Batch_active_idx" ON "Batch"("active");

-- CreateIndex
CREATE INDEX "Centre_city_idx" ON "Centre"("city");

-- CreateIndex
CREATE INDEX "Centre_active_idx" ON "Centre"("active");

-- CreateIndex
CREATE INDEX "Course_active_idx" ON "Course"("active");

-- CreateIndex
CREATE INDEX "Enrollment_status_idx" ON "Enrollment"("status");

-- CreateIndex
CREATE INDEX "OtpChallenge_purpose_idx" ON "OtpChallenge"("purpose");

-- CreateIndex
CREATE INDEX "Resource_courseId_idx" ON "Resource"("courseId");

-- CreateIndex
CREATE INDEX "Resource_active_idx" ON "Resource"("active");

-- CreateIndex
CREATE INDEX "Resource_createdAt_idx" ON "Resource"("createdAt");

-- CreateIndex
CREATE INDEX "ResourceActivity_userId_resourceId_idx" ON "ResourceActivity"("userId", "resourceId");

-- CreateIndex
CREATE INDEX "StudentAssignment_status_idx" ON "StudentAssignment"("status");

-- CreateIndex
CREATE INDEX "Test_scheduledAt_idx" ON "Test"("scheduledAt");

-- CreateIndex
CREATE INDEX "User_status_idx" ON "User"("status");

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
