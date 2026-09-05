/*
  Warnings:

  - You are about to drop the column `createdAt` on the `Centre` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Centre` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "StorageProvider" AS ENUM ('GOOGLE_DRIVE', 'SUPABASE', 'LEGACY');

-- DropForeignKey
ALTER TABLE "ParentStudent" DROP CONSTRAINT "ParentStudent_parentId_fkey";

-- DropForeignKey
ALTER TABLE "ParentStudent" DROP CONSTRAINT "ParentStudent_studentId_fkey";

-- DropIndex
DROP INDEX "ResourceActivity_userId_resourceId_idx";

-- AlterTable
ALTER TABLE "Centre" DROP COLUMN "createdAt",
DROP COLUMN "updatedAt";

-- AlterTable
ALTER TABLE "Resource" ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "driveFileId" TEXT,
ADD COLUMN     "driveFolderId" TEXT,
ADD COLUMN     "storageProvider" "StorageProvider" NOT NULL DEFAULT 'GOOGLE_DRIVE';

-- CreateIndex
CREATE INDEX "Resource_storageProvider_idx" ON "Resource"("storageProvider");

-- CreateIndex
CREATE INDEX "Resource_driveFileId_idx" ON "Resource"("driveFileId");

-- AddForeignKey
ALTER TABLE "ParentStudent" ADD CONSTRAINT "ParentStudent_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "ParentProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParentStudent" ADD CONSTRAINT "ParentStudent_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "StudentProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
