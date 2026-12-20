const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const {PrismaClient} = require('@prisma/client')
const prisma = new PrismaClient
const { exec } = require('child_process')
const util = require('util')
const path = require("node:path");
const { table } = require('node:console')
const execAsync = util.promisify(exec)
const fs = require('fs')
const { ref } = require('node:process')

let tablesPDF = []


let win
let tableNow = ''
let nameTableNow = ''
const createWindow = () => {
  win = new BrowserWindow({
    width: 800,
    height: 600,
    resizable: false,
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
    }
  })

  win.loadFile('./src/views/index.html')
}

app.whenReady().then(() => {
  createWindow()

  ipcMain.on('join-PDF', async () => {
    const {filePath, canceled} = await dialog.showSaveDialog(win, {
      title: 'Salvar PDF',
      defaultPath: 'documento.pdf',
      filters: [{ name: 'PDF Files', extensions: ['pdf'] }]
    })

    const pagePDF = new BrowserWindow({
      show: false,
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        contextIsolation: true,
      },
    })

    pagePDF.loadFile('./src/views/pdf.html')


    await pagePDF.webContents.once('did-finish-load', async () => {
      const pdfData = await pagePDF.webContents.printToPDF({ printBackground: true })

      await fs.writeFileSync(filePath, pdfData)

      pagePDF.close()
    })
  })


  ipcMain.on('edit-individual', async (event, value, table, id, type) => {
    console.log('Coluna: ', type)
    
    let tvalue = value
    let ttype
    
    if (type == 'preço') {
      tvalue = Number(tvalue.replace(/\./g, '').replace(',', '.'))
    }

    if (type == 'preço') {
      ttype = 'preco'

      await prisma.$executeRawUnsafe(`
        UPDATE "${table}" SET ${ttype} = ${tvalue} WHERE id = ${id}
      `)
    } else {
      if (type == 'descrição') {
        ttype = 'descricao'
      } else {
        ttype = 'codigo'
      }
      await prisma.$executeRawUnsafe(`
        UPDATE "${table}" SET ${ttype} = '${tvalue}' WHERE id = ${id}
      `)
    }
    
    console.log(table)
    console.log(ttype)
    console.log(tvalue)
    console.log(id)

    
  })

  ipcMain.on('edit-tables', async (event, tables, value, method, action) => {
    console.log(value, method, action)
    console.log(tables)

    for (const table of tables) {
      
      if (method == '+') {
        if (action == 'Aumentar') {
          await prisma.$executeRawUnsafe(`
            UPDATE "${table}" SET preco = preco + ${Number(value)}  
          `)
        } else {
          await prisma.$executeRawUnsafe(`
            UPDATE "${table}"
            SET preco = CASE
                WHEN preco - ${Number(value)} < 0 THEN 0
                ELSE preco - ${Number(value)}
            END
          `)
        }
      } else if (method == '%') {
        if (action == 'Aumentar') {
          await prisma.$executeRawUnsafe(`
            UPDATE "${table}" SET preco = preco + ${Number(value)} * preco / 100  
          `)
        } else {
          await prisma.$executeRawUnsafe(`
            UPDATE "${table}"
            SET preco = CASE
                WHEN preco - ${Number(value)} * preco / 100 < 0 THEN 0
                ELSE preco - ${Number(value)} * preco / 100
            END
          `)
        }
      }

    }
  })

  ipcMain.on('delete-tables', async (event, tables) => {
    console.log("tabelas: ", tables)
    if (tables.length != 0) {
      
      const refs = tables[0].split('_').at(-1)
      for (const el of tables) {
        let i = el.split('_')
        i.pop()
        i = i.join()

        let refTables = await prisma.$queryRawUnsafe(`
          SELECT tabelas FROM referencias WHERE id = "${refs}"
        `)

        refTables = refTables[0].tabelas.split('/')
        refTables.splice(refTables.indexOf(i), 1)
        refTables = refTables.join('/')

        
        if (refTables.split('')[0] != '/') {
          refTables = '/' + refTables
        }

        await prisma.$executeRawUnsafe(`
          UPDATE referencias SET tabelas = "${refTables}" WHERE id = "${refs}"
        `)
        
        await prisma.$executeRawUnsafe(`
          DROP TABLE IF EXISTS "${el}"
        `)
      }
    }
    
  })

  ipcMain.handle('create-reference', async (event, name) => {
    console.log(name)

    const res = await prisma.referencias.create({
      data: {
        nome: name,
        tabelas: ''
      }
    })

    return res
  })

  ipcMain.on('delete-tables-ref', async (event, id) => {
    let tables = await prisma.referencias.findFirst({
      where: {
        id: Number(id)
      },
      select: {
        tabelas: true
      }
    })

    tables = tables.tabelas.split('/').filter(el => el != '').map((el) => {
      return el + '_' + id
    })

    console.log('Tableas: ', tables)

    for (let i = 0 ; i < tables.length ; i++) {

      await prisma.$executeRawUnsafe(`
        DROP TABLE IF EXISTS "${tables[i]}"
      `)

    }
  })

  ipcMain.handle('get-tables-PDF', async () => {
    const objtabs = {}
    
    for (let i = 0 ; i < tablesPDF.length ; i++) {
      const rows = await prisma.$queryRawUnsafe(`
        SELECT * FROM "${tablesPDF[i]}" ORDER BY id ASC
      `)

      objtabs[tablesPDF[i]] = rows
    }

    return objtabs
  })

  ipcMain.handle('get-references', async () => {
    const references = await prisma.referencias.findMany() 

    return references
  })

  ipcMain.handle('add-row', async (event, table, data) => {
    await prisma.$executeRawUnsafe(`
      INSERT INTO "${table}" (codigo, descricao, preco) VALUES ('${data[0]}', '${data[1]}', '${data[2]}')  
    `)

    const res = await prisma.$queryRawUnsafe(`
      SELECT * FROM "${table}" ORDER BY id DESC LIMIT 1
    `)

    return res
  })

  ipcMain.on('edit-reference', async (event, id, name) => {
    await prisma.referencias.update({
      where: {
        id: Number(id)
      },
      data: {
        nome: name
      }
    })
  })

  ipcMain.on('contain-bar', async() => {
    dialog.showMessageBox({
        type: 'warning',
        message: 'Por favor não use o caractere "/" no nome da sua tabela...',
        buttons: ['Ok']
    })
  })

  ipcMain.on('already-exist', async() => {
    dialog.showMessageBox({
        type: 'warning',
        message: 'Esta referência já existe...',
        buttons: ['Ok']
    })
  })

  ipcMain.handle('confirm', async() => {
    const res = dialog.showMessageBox({
        type: 'question',
        message: 'Deletar esta referência irá deletar todas tabelas referentes a ela...',
        buttons: ['Continuar', 'Cancelar']
    })

    return res
  })

  ipcMain.on('delete-reference', async (event, id) => {
    await prisma.referencias.delete({
      where: {
        id: Number(id)
      }
    })
  })

  ipcMain.on('set-tablesPDF', (event, tabs) => {
    console.log('TabelasPDF: ', tabs)
    tablesPDF = tabs
  })

  ipcMain.on('join-tables', async (event, table, name) => {
    tableNow = table
    nameTableNow = name

    win.loadFile('./src/views/tables.html')
  })

  ipcMain.handle('get-tables', async (event, reference, id) => {
    const objTables = {}
    
    console.log(reference)

    let tables = await prisma.referencias.findFirst({
      where: {
        nome: reference
      },
      select: {
        tabelas: true
      }
    })

    tables = tables.tabelas.split('/').filter((el) => el != '')
    
    for (let i = 0; i < tables.length; i++) {
      const nameTable = `${tables[i]}_${id}`
      
      const elements = await prisma.$queryRawUnsafe(`
        SELECT * FROM "${nameTable}"
      `)

      objTables[nameTable] = elements
    }
    
    return objTables
  })

  ipcMain.handle('get-table', () => {
    const x = []
    x.push(tableNow)
    x.push(nameTableNow)
    
    return x
  })

  ipcMain.on('go-to-home', () => {
    win.loadFile('./src/views/index.html')
  })

  ipcMain.on('edit-rows', async (event, rows, value, method, action) => {
    console.log('nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn')
    const keys = Object.keys(rows)

    for (let i = 0 ; i < keys.length ; i++) {

      console.log('tabela: ', keys[i])
      console.log('dados: ', rows[keys[i]])
      
      for (let j = 0 ; j < rows[keys[i]].length ; j++) {

        const id = rows[keys[i]][j]
        console.log('id:', id)

        //UPDATE referencias SET tabelas = "${refTables}" WHERE id = "${refs}"
        if (method == '+') {
          if (action == 'Aumentar') {
            await prisma.$executeRawUnsafe(`
                UPDATE "${keys[i]}" SET preco = ${Number(value)} + preco WHERE id = ${id}
            `)
          } else {
            await prisma.$executeRawUnsafe(`
              UPDATE "${keys[i]}"
              SET preco = CASE
                  WHEN preco - ${Number(value)} < 0 THEN 0
                  ELSE preco - ${Number(value)}
              END WHERE id = ${id}
            `)
          }
        } else if (method == '%') {
          if (action == 'Aumentar') {
            await prisma.$executeRawUnsafe(`
              UPDATE "${keys[i]}" SET preco = preco + ${Number(value)} * preco / 100 WHERE id = ${id}
            `)
          } else {
            await prisma.$executeRawUnsafe(`
              UPDATE "${keys[i]}"
              SET preco = CASE
                  WHEN preco - ${Number(value)} * preco / 100 < 0 THEN 0
                  ELSE preco - ${Number(value)} * preco / 100
              END WHERE id = ${id}
            `)
          }
        }

      }

    }


  })

  ipcMain.on('is-nan', async () => {
    dialog.showMessageBox({
      type: 'warning',
      message: 'O espaço "preço" precisa ser um número...',
      buttons: ['Ok']
    })
  })

  ipcMain.on('delete-rows', async (event, rows) => {
    const keys = Object.keys(rows)

    
    if (keys.length > 0) {
      for (let i = 0 ; i < keys.length ; i++) {
        const table = keys[i]   
        console.log(table)

        for (let x = 0 ; x < rows[table].length ; x++) {
          
          const id = rows[table][x]
          
          const query = `
            DELETE FROM "${table}" WHERE id = ${id}
          `

          await prisma.$executeRawUnsafe(query)
        }
      }
    }
  })

  ipcMain.on('add-table', async (event, name, reference, id) => {
    console.log('dddddd', reference)
    
    if (name == '') {
      dialog.showMessageBox({
        type: 'warning',
        message: 'A tabela precisa ter um nome...',
        buttons: ['Ok']
      })
    }else if(name.split('/').length > 1) {
      dialog.showMessageBox({
        type: 'warning',
        message: 'Por favor não use o caractere "/" no nome da sua tabela...',
        buttons: ['Ok']
      })
    } else {
      let tables = (await prisma.referencias.findFirst({
        where: {
          nome: reference
        }, 
        select: {
          tabelas: true
        }
      }))

      const data = `${tables.tabelas}/${name}`
      
      async function editRef() {    
        await prisma.referencias.update({
          where: {
            nome: reference
          }, 
          data: {
            tabelas: data
          }
        })
      }

      if (tables.tabelas != null) {
        tables = tables.tabelas.split('/')
        
        if (tables.indexOf(name) != -1) {
          dialog.showMessageBox({
            type: 'warning',
            message: 'Esta tabela já existe...',
            buttons: ['Ok']
          })
        } else {
          editRef()
          const res = await prisma.$executeRawUnsafe(`
            CREATE TABLE IF NOT EXISTS "${name}_${id}" (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              codigo TEXT,
              descricao TEXT,
              preco REAL
            );
          `)

          await execAsync('npx prisma db pull --force')
        }
      } else {
        editRef()
        const res = await prisma.$executeRawUnsafe(`
          CREATE TABLE IF NOT EXISTS "${name}_${id}" (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            codigo TEXT,
            descricao TEXT,
            preco REAL
          );
        `).then(() => {
          console.log('deu')
        })
        
        await execAsync('npx prisma db pull --force')
        

        
          
      }
        
     }
  })


  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', async () => {
  if (process.platform !== 'darwin') {
    await prisma.$disconnect()
    app.quit()
  }
})

//edit-rows
// delete-tables

//create-reference
