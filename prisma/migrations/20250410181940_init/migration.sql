/*
  Warnings:

  - You are about to drop the `references` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "references";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "referencias" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL
);
