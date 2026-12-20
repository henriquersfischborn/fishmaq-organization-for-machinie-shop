const {contextBridge, ipcRenderer} = require('electron')

contextBridge.exposeInMainWorld('api', {
    getReferences: () => {
        const references = ipcRenderer.invoke('get-references')
        return references
    },
    joinTables: async (table, name) => {
        
        ipcRenderer.send('join-tables', table, name)
    },
    receiveTable: async () => {
        const table = await ipcRenderer.invoke('get-table')
        return table
    },
    goToHome: () => {
        ipcRenderer.send('go-to-home')
    },
    addTable: (name, reference, id) => {
        ipcRenderer.send('add-table', name, reference, id)
    },
    getTables: async (reference, id) => {
        const tables = await ipcRenderer.invoke('get-tables', reference, id)
        return tables
    },
    addRow: async (table, data) => {
        const res = await ipcRenderer.invoke('add-row', table, data)
        console.log(res)
        return res
    },
    isNan: async () => {
        ipcRenderer.send('is-nan')
    },
    createPDF: async (tables)=> {
        ipcRenderer.send('set-tablesPDF', tables)

        ipcRenderer.send('join-PDF')
    },
    getTablesPDF: async () => {
        const tables = await ipcRenderer.invoke('get-tables-PDF')
        return tables
    },
    deleteTables: async (tables) => {
        await ipcRenderer.send('delete-tables', tables)
    },
    deleteRows: async (rows) => {
        await ipcRenderer.send('delete-rows', rows)
    },
    editTables: async (tables, value, method, action) => {
        await ipcRenderer.send('edit-tables', tables, value, method, action)
    },
    
    editRows: async (rows, value, method, action) => {
        await ipcRenderer.send('edit-rows', rows, value, method, action)
    },
    editIndividual: (value, table, id, type) => {
        ipcRenderer.send('edit-individual', value, table, id, type)
    },
    warning: () => {
        ipcRenderer.send('warning')
    },
    editPriceIndividual: () => {

    },
    createReference: (name) => {
        const ref = ipcRenderer.invoke('create-reference', name)
        return ref
    },
    containBar: () => {
        ipcRenderer.send('contain-bar')
    },
    alreadyExist: () => {
        ipcRenderer.send('already-exist')
    },
    editReference: (id, name) => {
        ipcRenderer.send('edit-reference', id, name)
    },
    confirm: async () => {
        const res = await ipcRenderer.invoke('confirm')
        return res
    },
    deleteReference: (id) => {
        ipcRenderer.send('delete-reference', id)
    },
    deleteTablesRef: (id) => {
        ipcRenderer.send('delete-tables-ref', id)
    }
})

//get-table