/*
  Warnings:

  - You are about to drop the column `Slag` on the `Room` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[Slug]` on the table `Room` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[email]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `Slug` to the `Room` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "public"."Room_Slag_key";

-- AlterTable
ALTER TABLE "public"."Room" DROP COLUMN "Slag",
ADD COLUMN     "Slug" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."User" ALTER COLUMN "email" DROP NOT NULL,
ALTER COLUMN "photo" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Room_Slug_key" ON "public"."Room"("Slug");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");
