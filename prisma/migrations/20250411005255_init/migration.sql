/*
  Warnings:

  - A unique constraint covering the columns `[nome]` on the table `referencias` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "referencias_nome_key" ON "referencias"("nome");
