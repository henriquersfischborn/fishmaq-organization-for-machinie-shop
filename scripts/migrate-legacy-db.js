#!/usr/bin/env node
'use strict'

// Migra o banco do modelo antigo (uma tabela física do SQLite por "tabela"
// criada na interface, com a lista de nomes em `referencias.tabelas`) para o
// schema relacional: referencias -> tabelas -> linhas.
//
// É idempotente: se o banco já está no schema novo, apenas aplica as
// migrações pendentes. O banco antigo nunca é apagado — fica como backup.

const { DatabaseSync } = require('node:sqlite')
const { execSync } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const RAIZ = path.join(__dirname, '..')
const DIR_PRISMA = path.join(RAIZ, 'prisma')

function lerDatabaseUrl () {
  const arquivoEnv = path.join(RAIZ, '.env')

  if (!fs.existsSync(arquivoEnv)) {
    throw new Error('Arquivo .env não encontrado. Copie .env.example para .env.')
  }

  const linha = fs.readFileSync(arquivoEnv, 'utf8')
    .split(/\r?\n/)
    .find((l) => l.trim().startsWith('DATABASE_URL'))

  if (!linha) throw new Error('DATABASE_URL não encontrada em .env')

  const valor = linha.slice(linha.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')

  if (!valor.startsWith('file:')) {
    throw new Error(`DATABASE_URL inesperada: ${valor}`)
  }

  return valor.slice('file:'.length)
}

// O caminho é relativo ao diretório do schema (prisma/), como o Prisma faz.
function caminhoDoBanco () {
  const caminho = lerDatabaseUrl()
  return path.isAbsolute(caminho) ? caminho : path.resolve(DIR_PRISMA, caminho)
}

function executar (comando) {
  execSync(comando, { cwd: RAIZ, stdio: 'inherit' })
}

// Nomes de tabela não podem ser parâmetros em SQL: escapamos as aspas.
function citar (nome) {
  return '"' + String(nome).replace(/"/g, '""') + '"'
}

function nomesDeTabelas (db) {
  return db.prepare(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
  ).all().map((linha) => linha.name)
}

// O banco antigo tem a coluna `tabelas` em `referencias`.
function ehLegado (arquivo) {
  const db = new DatabaseSync(arquivo)

  try {
    return db.prepare('PRAGMA table_info("referencias")').all()
      .some((coluna) => coluna.name === 'tabelas')
  } finally {
    db.close()
  }
}

function paraTextoOuNulo (valor) {
  if (valor === null || valor === undefined || valor === '') return null
  return String(valor)
}

function paraPrecoOuNulo (valor) {
  if (valor === null || valor === undefined || valor === '') return null
  const numero = Number(valor)
  return Number.isFinite(numero) ? numero : null
}

// Lê tudo do banco antigo para a memória, antes de qualquer alteração.
function lerLegado (arquivo) {
  const db = new DatabaseSync(arquivo)

  try {
    const referencias = db.prepare('SELECT id, nome, tabelas FROM "referencias" ORDER BY id ASC').all()
    const existentes = nomesDeTabelas(db)

    return referencias.map((referencia) => {
      const nomes = []

      // 1. Nomes declarados na string `/`-delimitada (ignora segmentos vazios,
      //    que a implementação antiga gerava — ex.: "//ttt").
      for (const bruto of String(referencia.tabelas ?? '').split('/')) {
        const nome = bruto.trim()

        if (nome !== '' && !nomes.includes(nome) && existentes.includes(`${nome}_${referencia.id}`)) {
          nomes.push(nome)
        }
      }

      // 2. Tabelas físicas que existem mas não estão declaradas na string
      //    (ela podia ficar inconsistente depois de edições e exclusões).
      const sufixo = `_${referencia.id}`

      for (const tabela of existentes) {
        if (!tabela.endsWith(sufixo)) continue

        const nome = tabela.slice(0, -sufixo.length)
        if (nome !== '' && !nomes.includes(nome)) nomes.push(nome)
      }

      const linhas = {}

      for (const nome of nomes) {
        linhas[nome] = db.prepare(
          `SELECT codigo, descricao, preco FROM ${citar(`${nome}_${referencia.id}`)} ORDER BY id ASC`
        ).all()
      }

      return {
        id: referencia.id,
        nome: referencia.nome,
        nomes,
        linhas
      }
    })
  } finally {
    db.close()
  }
}

async function importar (referencias) {
  const { PrismaClient } = require('@prisma/client')
  const prisma = new PrismaClient()

  let totalTabelas = 0
  let totalLinhas = 0

  try {
    for (const referencia of referencias) {
      await prisma.referencia.create({
        data: { id: referencia.id, nome: referencia.nome }
      })

      for (const nome of referencia.nomes) {
        const tabela = await prisma.tabela.create({
          data: { nome, referenciaId: referencia.id }
        })

        totalTabelas += 1

        const linhas = referencia.linhas[nome].map((linha) => ({
          tabelaId: tabela.id,
          codigo: paraTextoOuNulo(linha.codigo),
          descricao: paraTextoOuNulo(linha.descricao),
          preco: paraPrecoOuNulo(linha.preco)
        }))

        if (linhas.length > 0) {
          await prisma.linha.createMany({ data: linhas })
          totalLinhas += linhas.length
        }
      }
    }
  } finally {
    await prisma.$disconnect()
  }

  return { totalTabelas, totalLinhas }
}

async function main () {
  const arquivo = caminhoDoBanco()

  // O client é gerado a partir do schema atual; garante que não está velho.
  executar('npx prisma generate')

  if (!fs.existsSync(arquivo)) {
    console.log('Banco novo: aplicando as migrações...')
    executar('npx prisma migrate deploy')
    console.log(`Banco criado em ${arquivo}`)
    return
  }

  if (!ehLegado(arquivo)) {
    console.log('Banco já está no schema relacional. Aplicando migrações pendentes...')
    executar('npx prisma migrate deploy')
    return
  }

  console.log('Banco legado detectado. Lendo os dados...')
  const referencias = lerLegado(arquivo)

  const backup = `${arquivo}.legacy-backup-${new Date().toISOString().replace(/[:.]/g, '-')}`
  fs.copyFileSync(arquivo, backup)
  console.log(`Backup do banco antigo: ${backup}`)

  // O Prisma precisa criar o schema novo em um arquivo vazio.
  fs.rmSync(arquivo)

  try {
    executar('npx prisma migrate deploy')
  } catch (erro) {
    fs.copyFileSync(backup, arquivo)
    console.error('Falha ao aplicar as migrações; o banco antigo foi restaurado.')
    throw erro
  }

  const { totalTabelas, totalLinhas } = await importar(referencias)

  console.log(
    `Migração concluída: ${referencias.length} referência(s), ` +
    `${totalTabelas} tabela(s), ${totalLinhas} linha(s).`
  )
}

main().catch((erro) => {
  console.error(erro)
  process.exitCode = 1
})
