-- AlterTable
ALTER TABLE "TSTSRegistration" ADD COLUMN     "resultMarks" DOUBLE PRECISION,
ADD COLUMN     "resultPublished" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "resultStatus" TEXT;
