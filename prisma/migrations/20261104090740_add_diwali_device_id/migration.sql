/*
  Warnings:

  - You are about to drop the column `userId` on the `DiwaliWish` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[deviceId]` on the table `DiwaliWish` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `deviceId` to the `DiwaliWish` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "DiwaliWish" DROP CONSTRAINT "DiwaliWish_userId_fkey";

-- DropIndex
DROP INDEX "DiwaliWish_userId_key";

-- AlterTable
ALTER TABLE "DiwaliWish" DROP COLUMN "userId",
ADD COLUMN     "deviceId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "DiwaliWish_deviceId_key" ON "DiwaliWish"("deviceId");
