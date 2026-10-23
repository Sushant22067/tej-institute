-- CreateTable
CREATE TABLE "TSTSRegistration" (
    "id" TEXT NOT NULL,
    "registrationNo" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "gender" TEXT NOT NULL,
    "currentClass" TEXT NOT NULL,
    "schoolName" TEXT NOT NULL,
    "schoolBoard" TEXT,
    "previousPercentage" DOUBLE PRECISION,
    "studentEmail" TEXT NOT NULL,
    "studentPhone" TEXT NOT NULL,
    "parentName" TEXT NOT NULL,
    "parentPhone" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "guardianConsent" BOOLEAN NOT NULL DEFAULT false,
    "emailSent" BOOLEAN NOT NULL DEFAULT false,
    "emailSentAt" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'REGISTERED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TSTSRegistration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TSTSRegistration_registrationNo_key" ON "TSTSRegistration"("registrationNo");

-- CreateIndex
CREATE INDEX "TSTSRegistration_studentName_idx" ON "TSTSRegistration"("studentName");

-- CreateIndex
CREATE INDEX "TSTSRegistration_studentEmail_idx" ON "TSTSRegistration"("studentEmail");

-- CreateIndex
CREATE INDEX "TSTSRegistration_createdAt_idx" ON "TSTSRegistration"("createdAt");
