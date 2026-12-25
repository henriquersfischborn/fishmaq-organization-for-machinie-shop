// Gera a build do Windows (pasta com o .exe) em `dist/`.
//
//   npm run dist
//
// O app é empacotado sem asar de propósito: o Prisma carrega um engine
// nativo (`query_engine-windows.dll.node`) via require, e um arquivo .node
// dentro de um asar não pode ser carregado.

import { packager } from '@electron/packager'
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const NOME = 'FishmaqSystem'

// --------------------------------------------------------------- Banco-modelo
// Banco vazio, com o schema já aplicado, que o app copia para a pasta do
// usuário no primeiro uso.
const MODELO = path.join(RAIZ, 'build', 'database.sqlite')

fs.rmSync(MODELO, { force: true })
fs.mkdirSync(path.dirname(MODELO), { recursive: true })

execSync('npx prisma migrate deploy', {
  cwd: RAIZ,
  stdio: 'inherit',
  env: { ...process.env, DATABASE_URL: 'file:' + MODELO.replace(/\\/g, '/') }
})

// O que não entra no pacote. O banco real, os backups e o .env ficam de fora.
const IGNORAR = [
  /^\/dist($|\/)/,
  /^\/build($|\/)/,
  /^\/docs($|\/)/,
  /^\/scripts($|\/)/,
  /^\/prisma($|\/)/,
  /^\/\.git($|\/)/,
  /^\/CLAUDE\.md$/,
  /^\/README\.md$/,
  /^\/\.gitignore$/,
  /^\/\.env(\.example)?$/,
  /^\/fishmaq-smoke\.txt$/
]

// Em runtime o app carrega só o Prisma Client e o client gerado (`.prisma`).
// Todo o resto de `node_modules` é ferramenta de build. Os diretórios
// intermediários entram na lista: sem eles o packager não desce até os filhos.
function manterEmNodeModules (caminho) {
  if (caminho === '/node_modules') return true
  if (caminho === '/node_modules/@prisma') return true
  if (caminho.startsWith('/node_modules/@prisma/client')) return true
  if (caminho.startsWith('/node_modules/.prisma')) return true

  return false
}

function ignorar (caminho) {
  if (caminho.startsWith('/node_modules')) return !manterEmNodeModules(caminho)

  return IGNORAR.some((regex) => regex.test(caminho))
}

// ------------------------------------------------------------------ Empacota

const [destino] = await packager({
  dir: RAIZ,
  name: NOME,
  executableName: NOME,
  platform: 'win32',
  arch: 'x64',
  out: path.join(RAIZ, 'dist'),
  overwrite: true,
  asar: false,
  prune: false,
  extraResource: [MODELO],
  appVersion: '1.0.0',
  win32metadata: {
    CompanyName: 'Fishmaq',
    ProductName: NOME,
    FileDescription: 'Organização de tabelas de preço',
    InternalName: NOME,
    OriginalFilename: `${NOME}.exe`
  },
  ignore: ignorar
})

console.log(`\nBuild gerada em: ${destino}`)
console.log(`Executável:      ${path.join(destino, NOME + '.exe')}`)
