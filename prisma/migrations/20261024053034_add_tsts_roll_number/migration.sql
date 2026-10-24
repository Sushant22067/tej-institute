/*
  Warnings:

  - A unique constraint covering the columns `[rollNumber]` on the table `TSTSRegistration` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "TSTSRegistration" ADD COLUMN     "rollNumber" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "TSTSRegistration_rollNumber_key" ON "TSTSRegistration"("rollNumber");
