#!/usr/bin/env node
'use strict'

// Teste de fumaça do schema: roda as operações que a aplicação usa contra um
// banco temporário. Não toca no banco de verdade.
//
//   npm test

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { execSync } = require('node:child_process')
const { PrismaClient, Prisma } = require('@prisma/client')

const RAIZ = path.join(__dirname, '..')
const ARQUIVO = path.join(RAIZ, 'prisma', 'smoke-test.sqlite')
const URL_BANCO = 'file:./smoke-test.sqlite'

fs.rmSync(ARQUIVO, { force: true })

execSync('npx prisma migrate deploy', {
  cwd: RAIZ,
  stdio: 'ignore',
  env: { ...process.env, DATABASE_URL: URL_BANCO }
})

const prisma = new PrismaClient({ datasources: { db: { url: 'file:' + ARQUIVO } } })

async function main () {
  // ------------------------------------------------------------ Referências
  const referencia = await prisma.referencia.create({ data: { nome: 'Cliente A' } })
  assert.equal(referencia.nome, 'Cliente A', 'cria referência')

  await assert.rejects(
    prisma.referencia.create({ data: { nome: 'Cliente A' } }),
    (erro) => erro.code === 'P2002',
    'nome de referência é único'
  )

  // ---------------------------------------------------------------- Tabelas
  const tabela = await prisma.tabela.create({
    data: { nome: 'Peças/Inox', referenciaId: referencia.id }
  })

  // O mesmo nome pode existir em outra referência...
  const outra = await prisma.referencia.create({ data: { nome: 'Cliente B' } })
  const outraTabela = await prisma.tabela.create({
    data: { nome: 'Peças/Inox', referenciaId: outra.id }
  })

  // ...mas não duas vezes na mesma referência.
  await assert.rejects(
    prisma.tabela.create({ data: { nome: 'Peças/Inox', referenciaId: referencia.id } }),
    (erro) => erro.code === 'P2002',
    '(referencia, nome) é único'
  )

  // ----------------------------------------------------------------- Linhas
  await prisma.linha.createMany({
    data: [
      { tabelaId: tabela.id, codigo: 'A1', descricao: 'Parafuso', preco: 10 },
      { tabelaId: tabela.id, codigo: 'B2', descricao: 'Porca', preco: 20 },
      { tabelaId: tabela.id, codigo: 'C3', descricao: 'Arruela', preco: null }
    ]
  })
  await prisma.linha.create({
    data: { tabelaId: outraTabela.id, codigo: 'Z9', descricao: 'Sobressalente', preco: 5 }
  })

  const ordenadas = await prisma.linha.findMany({
    where: { tabelaId: tabela.id },
    orderBy: { id: 'asc' }
  })
  assert.deepEqual(
    ordenadas.map((linha) => linha.codigo),
    ['A1', 'B2', 'C3'],
    'a ordem de inserção é preservada'
  )

  // -------------------------------------------- Ajuste de preço em massa (%)
  const tabelaIds = [tabela.id]

  await prisma.$executeRaw(
    Prisma.sql`UPDATE "linhas" SET preco = COALESCE(preco, 0) + 10 * COALESCE(preco, 0) / 100 WHERE "tabelaId" IN (${Prisma.join(tabelaIds)})`
  )

  const aumentadas = await prisma.linha.findMany({
    where: { tabelaId: tabela.id },
    orderBy: { id: 'asc' }
  })
  assert.deepEqual(
    aumentadas.map((linha) => linha.preco),
    [11, 22, 0],
    'aumento de 10% (preço nulo vira 0)'
  )

  // O piso em zero vale para redução.
  await prisma.$executeRaw(
    Prisma.sql`UPDATE "linhas" SET preco = CASE WHEN COALESCE(preco, 0) - 100 < 0 THEN 0 ELSE COALESCE(preco, 0) - 100 END WHERE "tabelaId" IN (${Prisma.join(tabelaIds)})`
  )

  const reduzidas = await prisma.linha.findMany({
    where: { tabelaId: tabela.id },
    orderBy: { id: 'asc' }
  })
  assert.deepEqual(
    reduzidas.map((linha) => linha.preco),
    [0, 0, 0],
    'redução nunca fica negativa'
  )

  // --------------------------------------------------------------- Cascatas
  await prisma.tabela.delete({ where: { id: tabela.id } })
  assert.equal(
    await prisma.linha.count({ where: { tabelaId: tabela.id } }),
    0,
    'apagar a tabela apaga as linhas'
  )

  await prisma.referencia.delete({ where: { id: outra.id } })
  assert.equal(
    await prisma.tabela.count({ where: { referenciaId: outra.id } }),
    0,
    'apagar a referência apaga as tabelas'
  )
  assert.equal(
    await prisma.linha.count({ where: { tabelaId: outraTabela.id } }),
    0,
    'apagar a referência apaga as linhas'
  )

  // -------------------------------------------------------- Leitura da tela
  // Mesma consulta que o `get-tables` faz para montar { nome: linhas }.
  const restantes = await prisma.tabela.findMany({
    where: { referenciaId: referencia.id },
    include: { linhas: { orderBy: { id: 'asc' } } }
  })
  assert.equal(restantes.length, 0, 'a referência A ficou sem tabelas')

  console.log('OK — todas as verificações passaram.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
    fs.rmSync(ARQUIVO, { force: true })
  })
  .catch(async (erro) => {
    console.error(erro)
    await prisma.$disconnect()
    console.error(`Banco do teste mantido para inspeção: ${ARQUIVO}`)
    process.exitCode = 1
  })
