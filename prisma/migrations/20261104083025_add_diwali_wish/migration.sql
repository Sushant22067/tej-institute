-- CreateTable
CREATE TABLE "DiwaliWish" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DiwaliWish_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DiwaliWish_userId_key" ON "DiwaliWish"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "DiwaliWish_position_key" ON "DiwaliWish"("position");

-- CreateIndex
CREATE INDEX "DiwaliWish_createdAt_idx" ON "DiwaliWish"("createdAt");

-- AddForeignKey
ALTER TABLE "DiwaliWish" ADD CONSTRAINT "DiwaliWish_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
