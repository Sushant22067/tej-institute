-- CreateTable
CREATE TABLE "FreeResourceVisitor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "location" TEXT,
    "currentClass" TEXT,
    "goal" TEXT,
    "emailVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FreeResourceVisitor_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FreeResourceVisitor_email_idx" ON "FreeResourceVisitor"("email");

-- CreateIndex
CREATE INDEX "FreeResourceVisitor_mobile_idx" ON "FreeResourceVisitor"("mobile");

-- CreateIndex
CREATE INDEX "FreeResourceVisitor_createdAt_idx" ON "FreeResourceVisitor"("createdAt");
