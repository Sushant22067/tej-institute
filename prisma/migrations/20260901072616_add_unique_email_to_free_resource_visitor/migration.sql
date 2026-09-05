/*
  Warnings:

  - A unique constraint covering the columns `[email]` on the table `FreeResourceVisitor` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "FreeResourceVisitor_email_key" ON "FreeResourceVisitor"("email");
