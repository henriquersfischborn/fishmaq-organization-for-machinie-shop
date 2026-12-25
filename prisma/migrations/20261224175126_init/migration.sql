-- Baseline do schema relacional: referencias -> tabelas -> linhas.
-- Substitui as 5 migrações "init" antigas, que só criavam e derrubavam
-- a tabela `referencias`, e o modelo de "uma tabela física por tabela
-- do usuário".

-- CreateTable
CREATE TABLE "referencias" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "tabelas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nome" TEXT NOT NULL,
    "referenciaId" INTEGER NOT NULL,
    CONSTRAINT "tabelas_referenciaId_fkey" FOREIGN KEY ("referenciaId") REFERENCES "referencias" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "linhas" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tabelaId" INTEGER NOT NULL,
    "codigo" TEXT,
    "descricao" TEXT,
    "preco" REAL,
    CONSTRAINT "linhas_tabelaId_fkey" FOREIGN KEY ("tabelaId") REFERENCES "tabelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "referencias_nome_key" ON "referencias"("nome");

-- CreateIndex
CREATE INDEX "tabelas_referenciaId_idx" ON "tabelas"("referenciaId");

-- CreateIndex
CREATE UNIQUE INDEX "tabelas_referenciaId_nome_key" ON "tabelas"("referenciaId", "nome");

-- CreateIndex
CREATE INDEX "linhas_tabelaId_idx" ON "linhas"("tabelaId");
