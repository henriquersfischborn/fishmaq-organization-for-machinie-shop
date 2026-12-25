const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const { PrismaClient, Prisma } = require('@prisma/client')
const path = require('node:path')
const fs = require('node:fs')

let prisma = null

let win

// `--smoke` só inicializa o banco, grava o resultado e encerra. Serve para
// conferir uma build empacotada sem abrir a janela.
const MODO_SMOKE = process.argv.includes('--smoke')

// Em desenvolvimento o banco é o do projeto. Empacotado, o diretório da
// aplicação é somente leitura, então o banco vai para a pasta de dados do
// usuário e é semeado com o modelo vazio que acompanha o build.
function caminhoDoBanco () {
  if (!app.isPackaged) {
    return path.join(__dirname, 'prisma', 'database.sqlite')
  }

  const destino = path.join(app.getPath('userData'), 'database.sqlite')

  if (!fs.existsSync(destino)) {
    const modelo = path.join(process.resourcesPath, 'database.sqlite')

    fs.mkdirSync(path.dirname(destino), { recursive: true })
    fs.copyFileSync(modelo, destino)
  }

  return destino
}

function urlDoBanco () {
  return 'file:' + caminhoDoBanco().replace(/\\/g, '/')
}

// Referência aberta na tela de tabelas: { id, nome }
let referenciaAtual = { id: null, nome: '' }

// Nomes das tabelas selecionadas para o PDF da referência atual.
let tabelasPDF = []

// Mapeia o rótulo da coluna (como aparece na tela) para o campo do banco.
const CAMPOS = { 'preço': 'preco', 'descrição': 'descricao', 'código': 'codigo' }

// Aceita "1.234,56" (pt-BR) e "1234.56".
function parsePreco (valor) {
  if (valor === null || valor === undefined) return null
  if (typeof valor === 'number') return Number.isNaN(valor) ? null : valor

  let texto = String(valor).trim()
  if (texto === '') return null

  texto = texto.includes(',')
    ? texto.replace(/\./g, '').replace(',', '.')
    : texto.replace(/,/g, '')

  const numero = Number(texto)
  return Number.isNaN(numero) ? null : numero
}

function parseId (valor) {
  const numero = Number(valor)
  return Number.isInteger(numero) ? numero : null
}

function paraListaDeIds (valores) {
  if (!Array.isArray(valores)) return []
  return valores.map(parseId).filter((id) => id !== null)
}

// Busca a tabela pelo nome dentro de uma referência. O par
// (referenciaId, nome) é único no schema.
function buscarTabela (referenciaId, nome) {
  const id = parseId(referenciaId)
  if (id === null) return Promise.resolve(null)

  return prisma.tabela.findUnique({
    where: { referenciaId_nome: { referenciaId: id, nome: String(nome) } },
    select: { id: true }
  })
}

function serializarLinha (linha) {
  return {
    id: linha.id,
    codigo: linha.codigo,
    descricao: linha.descricao,
    preco: linha.preco
  }
}

// Monta o `SET` da edição de preço em massa. `valor` vai sempre como
// parâmetro; o único SQL fixo é a expressão aritmética. Mantém o piso em
// zero que a interface já aplicava.
function setPrecoEmMassa (valor, metodo, acao) {
  if (metodo === '%') {
    return acao === 'Aumentar'
      ? Prisma.sql`preco = COALESCE(preco, 0) + ${valor} * COALESCE(preco, 0) / 100`
      : Prisma.sql`preco = CASE WHEN COALESCE(preco, 0) - ${valor} * COALESCE(preco, 0) / 100 < 0 THEN 0 ELSE COALESCE(preco, 0) - ${valor} * COALESCE(preco, 0) / 100 END`
  }

  return acao === 'Aumentar'
    ? Prisma.sql`preco = COALESCE(preco, 0) + ${valor}`
    : Prisma.sql`preco = CASE WHEN COALESCE(preco, 0) - ${valor} < 0 THEN 0 ELSE COALESCE(preco, 0) - ${valor} END`
}

const createWindow = () => {
  win = new BrowserWindow({
    width: 800,
    height: 600,
    resizable: false,
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true
    }
  })

  win.loadFile('./src/views/index.html')
}

app.whenReady().then(async () => {
  prisma = new PrismaClient({ datasources: { db: { url: urlDoBanco() } } })

  if (!MODO_SMOKE) createWindow()

  // ---------------------------------------------------------------- PDF

  ipcMain.on('join-PDF', async () => {
    const { filePath, canceled } = await dialog.showSaveDialog(win, {
      title: 'Salvar PDF',
      defaultPath: 'documento.pdf',
      filters: [{ name: 'PDF Files', extensions: ['pdf'] }]
    })

    if (canceled || !filePath) return

    const pagePDF = new BrowserWindow({
      show: false,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true
      }
    })

    pagePDF.loadFile('./src/views/pdf.html')

    await pagePDF.webContents.once('did-finish-load', async () => {
      const pdfData = await pagePDF.webContents.printToPDF({ printBackground: true })

      fs.writeFileSync(filePath, pdfData)

      pagePDF.close()
    })
  })

  ipcMain.on('set-tablesPDF', (event, nomes) => {
    tabelasPDF = Array.isArray(nomes) ? nomes.map(String) : []
  })

  ipcMain.handle('get-tables-PDF', async () => {
    const referenciaId = referenciaAtual.id

    if (referenciaId === null || tabelasPDF.length === 0) return {}

    const tabelas = await prisma.tabela.findMany({
      where: { referenciaId, nome: { in: tabelasPDF } },
      orderBy: { id: 'asc' },
      include: { linhas: { orderBy: { id: 'asc' } } }
    })

    const objTabelas = {}
    for (const tabela of tabelas) {
      objTabelas[tabela.nome] = tabela.linhas.map(serializarLinha)
    }

    return objTabelas
  })

  // --------------------------------------------------------- Referências

  ipcMain.handle('get-references', async () => {
    return prisma.referencia.findMany({ orderBy: { id: 'asc' } })
  })

  ipcMain.handle('create-reference', async (event, nome) => {
    return prisma.referencia.create({ data: { nome: String(nome) } })
  })

  ipcMain.handle('edit-reference', async (event, id, nome) => {
    const referenciaId = parseId(id)
    const novoNome = String(nome ?? '').trim()

    if (referenciaId === null || novoNome === '') {
      return { ok: false, motivo: 'invalido' }
    }

    try {
      await prisma.referencia.update({
        where: { id: referenciaId },
        data: { nome: novoNome }
      })
      return { ok: true }
    } catch (erro) {
      if (erro.code === 'P2002') return { ok: false, motivo: 'duplicada' }
      throw erro
    }
  })

  // As tabelas e linhas da referência saem junto por ON DELETE CASCADE.
  ipcMain.handle('delete-reference', async (event, id) => {
    const referenciaId = parseId(id)
    if (referenciaId === null) return { ok: false }

    await prisma.referencia.delete({ where: { id: referenciaId } })
    return { ok: true }
  })

  // ------------------------------------------------------------ Tabelas

  ipcMain.on('join-tables', (event, id, nome) => {
    referenciaAtual = { id: parseId(id), nome: String(nome) }

    win.loadFile('./src/views/tables.html')
  })

  ipcMain.handle('get-table', () => {
    return [referenciaAtual.id, referenciaAtual.nome]
  })

  // Devolve { nomeDaTabela: [linhas] } para a referência informada.
  ipcMain.handle('get-tables', async (event, referenciaId) => {
    const id = parseId(referenciaId)
    if (id === null) return {}

    const tabelas = await prisma.tabela.findMany({
      where: { referenciaId: id },
      orderBy: { id: 'asc' },
      include: { linhas: { orderBy: { id: 'asc' } } }
    })

    const objTabelas = {}
    for (const tabela of tabelas) {
      objTabelas[tabela.nome] = tabela.linhas.map(serializarLinha)
    }

    return objTabelas
  })

  ipcMain.handle('add-table', async (event, nome, referenciaId) => {
    const nomeTabela = String(nome ?? '').trim()
    const id = parseId(referenciaId)

    if (nomeTabela === '') return { ok: false, motivo: 'sem-nome' }
    if (id === null) return { ok: false, motivo: 'sem-referencia' }

    try {
      await prisma.tabela.create({
        data: { nome: nomeTabela, referenciaId: id }
      })
      return { ok: true }
    } catch (erro) {
      if (erro.code === 'P2002') return { ok: false, motivo: 'duplicada' }
      throw erro
    }
  })

  ipcMain.handle('delete-tables', async (event, referenciaId, nomes) => {
    const id = parseId(referenciaId)
    if (id === null || !Array.isArray(nomes) || nomes.length === 0) {
      return { ok: false }
    }

    // As linhas caem junto por ON DELETE CASCADE.
    const { count } = await prisma.tabela.deleteMany({
      where: { referenciaId: id, nome: { in: nomes.map(String) } }
    })

    return { ok: true, removidas: count }
  })

  // ------------------------------------------------------------- Linhas

  ipcMain.handle('add-row', async (event, referenciaId, nomeTabela, dados) => {
    const tabela = await buscarTabela(referenciaId, nomeTabela)
    if (!tabela) return []

    const [codigo = '', descricao = '', preco = ''] = dados ?? []

    const linha = await prisma.linha.create({
      data: {
        tabelaId: tabela.id,
        codigo: codigo === '' ? null : String(codigo),
        descricao: descricao === '' ? null : String(descricao),
        preco: parsePreco(preco)
      }
    })

    return [serializarLinha(linha)]
  })

  ipcMain.handle('edit-individual', async (event, valor, referenciaId, nomeTabela, linhaId, tipo) => {
    const tabela = await buscarTabela(referenciaId, nomeTabela)
    const id = parseId(linhaId)

    if (!tabela || id === null) return { ok: false }

    const campo = CAMPOS[tipo] ?? 'codigo'
    const dados = campo === 'preco'
      ? { preco: parsePreco(valor) }
      : { [campo]: valor === '' ? null : String(valor) }

    // O `tabelaId` no filtro garante que a linha pertence à tabela aberta.
    const { count } = await prisma.linha.updateMany({
      where: { id, tabelaId: tabela.id },
      data: dados
    })

    return { ok: count > 0 }
  })

  // Aplica o ajuste de preço em todas as linhas das tabelas selecionadas.
  ipcMain.handle('edit-tables', async (event, referenciaId, nomes, valor, metodo, acao) => {
    const id = parseId(referenciaId)
    const numero = parsePreco(valor) ?? 0

    if (id === null || !Array.isArray(nomes) || nomes.length === 0) return { ok: false }

    const tabelas = await prisma.tabela.findMany({
      where: { referenciaId: id, nome: { in: nomes.map(String) } },
      select: { id: true }
    })

    if (tabelas.length === 0) return { ok: true, linha: 0 }

    const tabelaIds = tabelas.map((tabela) => tabela.id)
    const set = setPrecoEmMassa(numero, metodo, acao)

    const afetadas = await prisma.$executeRaw(
      Prisma.sql`UPDATE "linhas" SET ${set} WHERE "tabelaId" IN (${Prisma.join(tabelaIds)})`
    )

    return { ok: true, linhas: afetadas }
  })

  // Aplica o ajuste de preço apenas nas linhas selecionadas.
  ipcMain.handle('edit-rows', async (event, linhasPorTabela, valor, metodo, acao) => {
    const ids = []

    for (const nomes of Object.values(linhasPorTabela ?? {})) {
      ids.push(...paraListaDeIds(nomes))
    }

    if (ids.length === 0) return { ok: true, linhas: 0 }

    const numero = parsePreco(valor) ?? 0
    const set = setPrecoEmMassa(numero, metodo, acao)

    const afetadas = await prisma.$executeRaw(
      Prisma.sql`UPDATE "linhas" SET ${set} WHERE "id" IN (${Prisma.join(ids)})`
    )

    return { ok: true, linhas: afetadas }
  })

  ipcMain.handle('delete-rows', async (event, linhasPorTabela) => {
    const ids = []

    for (const nomes of Object.values(linhasPorTabela ?? {})) {
      ids.push(...paraListaDeIds(nomes))
    }

    if (ids.length === 0) return { ok: true, removidas: 0 }

    const { count } = await prisma.linha.deleteMany({ where: { id: { in: ids } } })

    return { ok: true, removidas: count }
  })

  // ------------------------------------------------------------ Avisos

  ipcMain.on('is-nan', async () => {
    dialog.showMessageBox({
      type: 'warning',
      message: 'O espaço "preço" precisa ser um número...',
      buttons: ['Ok']
    })
  })

  ipcMain.on('already-exist', async () => {
    dialog.showMessageBox({
      type: 'warning',
      message: 'Esta referência já existe...',
      buttons: ['Ok']
    })
  })

  ipcMain.on('tabela-existente', async () => {
    dialog.showMessageBox({
      type: 'warning',
      message: 'Esta tabela já existe...',
      buttons: ['Ok']
    })
  })

  ipcMain.on('tabela-sem-nome', async () => {
    dialog.showMessageBox({
      type: 'warning',
      message: 'A tabela precisa ter um nome...',
      buttons: ['Ok']
    })
  })

  ipcMain.handle('confirm', async () => {
    return dialog.showMessageBox({
      type: 'question',
      message: 'Deletar esta referência irá deletar todas tabelas referentes a ela...',
      buttons: ['Continuar', 'Cancelar']
    })
  })

  // ------------------------------------------------------------ Navegação

  ipcMain.on('go-to-home', () => {
    win.loadFile('./src/views/index.html')
  })

  if (MODO_SMOKE) {
    const linhas = [`banco: ${caminhoDoBanco()}`]

    try {
      linhas.push(`referencias: ${await prisma.referencia.count()}`)
      linhas.push(`tabelas: ${await prisma.tabela.count()}`)
      linhas.push(`linhas: ${await prisma.linha.count()}`)

      // Carrega a tela inicial numa janela oculta, com os handlers já
      // registrados, para conferir os caminhos e a ponte do preload.
      const janela = new BrowserWindow({
        show: false,
        webPreferences: {
          preload: path.join(__dirname, 'preload.js'),
          contextIsolation: true
        }
      })

      await janela.loadFile('./src/views/index.html')

      const titulo = await janela.webContents.executeJavaScript('document.title')
      const apiOk = await janela.webContents.executeJavaScript(
        'typeof window.api === "object" && typeof window.api.getReferences === "function"'
      )

      linhas.push(`tela: ${titulo}`)
      linhas.push(`preload: ${apiOk ? 'ok' : 'AUSENTE'}`)

      janela.destroy()
      linhas.push('OK')
    } catch (erro) {
      linhas.push(`ERRO: ${erro.message}`)
    }

    fs.writeFileSync(path.join(process.cwd(), 'fishmaq-smoke.txt'), linhas.join('\n'))

    await prisma.$disconnect()
    app.exit(0)
    return
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', async () => {
  if (process.platform !== 'darwin') {
    if (prisma) await prisma.$disconnect()
    app.quit()
  }
})
