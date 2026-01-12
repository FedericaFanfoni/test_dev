/*
  Warnings:

  - You are about to drop the column `email` on the `OtpCode` table. All the data in the column will be lost.
  - Added the required column `challengeId` to the `OtpCode` table without a default value. This is not possible if the table is not empty.
  - Added the required column `expiresAt` to the `OtpCode` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "OtpCode" DROP COLUMN "email",
ADD COLUMN     "challengeId" TEXT NOT NULL,
ADD COLUMN     "expiresAt" TIMESTAMP(3) NOT NULL;

-- CreateTable
CREATE TABLE "LoginChallenge" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LoginChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OtpCode_challengeId_idx" ON "OtpCode"("challengeId");

-- AddForeignKey
ALTER TABLE "LoginChallenge" ADD CONSTRAINT "LoginChallenge_accountId_fkey" FOREIGN KEY ("accountId") REFERENCES "Account"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OtpCode" ADD CONSTRAINT "OtpCode_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "LoginChallenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
