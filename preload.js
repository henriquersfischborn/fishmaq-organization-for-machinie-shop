const { contextBridge, ipcRenderer } = require('electron')

// O par (referenciaId, nome) identifica uma tabela; a linha é identificada
// pelo seu id. Nada aqui depende de nomes de tabelas físicas no SQLite.
contextBridge.exposeInMainWorld('api', {
    // ------------------------------------------------------- Referências
    getReferences: () => ipcRenderer.invoke('get-references'),
    createReference: (nome) => ipcRenderer.invoke('create-reference', nome),
    editReference: (id, nome) => ipcRenderer.invoke('edit-reference', id, nome),
    // Remove a referência e, por ON DELETE CASCADE, suas tabelas e linhas.
    deleteReference: (id) => ipcRenderer.invoke('delete-reference', id),

    // ----------------------------------------------------------- Navegação
    joinTables: (id, nome) => ipcRenderer.send('join-tables', id, nome),
    receiveTable: () => ipcRenderer.invoke('get-table'),
    goToHome: () => ipcRenderer.send('go-to-home'),

    // ------------------------------------------------------------ Tabelas
    getTables: (referenciaId) => ipcRenderer.invoke('get-tables', referenciaId),
    addTable: (nome, referenciaId) => ipcRenderer.invoke('add-table', nome, referenciaId),
    deleteTables: (referenciaId, nomes) => ipcRenderer.invoke('delete-tables', referenciaId, nomes),

    // ------------------------------------------------------------- Linhas
    addRow: (referenciaId, nomeTabela, dados) => ipcRenderer.invoke('add-row', referenciaId, nomeTabela, dados),
    editIndividual: (valor, referenciaId, nomeTabela, linhaId, tipo) => {
        return ipcRenderer.invoke('edit-individual', valor, referenciaId, nomeTabela, linhaId, tipo)
    },
    editTables: (referenciaId, nomes, valor, metodo, acao) => {
        return ipcRenderer.invoke('edit-tables', referenciaId, nomes, valor, metodo, acao)
    },
    editRows: (linhasPorTabela, valor, metodo, acao) => {
        return ipcRenderer.invoke('edit-rows', linhasPorTabela, valor, metodo, acao)
    },
    deleteRows: (linhasPorTabela) => ipcRenderer.invoke('delete-rows', linhasPorTabela),

    // ---------------------------------------------------------------- PDF
    createPDF: (nomes) => {
        ipcRenderer.send('set-tablesPDF', nomes)
        ipcRenderer.send('join-PDF')
    },
    getTablesPDF: () => ipcRenderer.invoke('get-tables-PDF'),

    // ------------------------------------------------------------- Avisos
    isNan: () => ipcRenderer.send('is-nan'),
    alreadyExist: () => ipcRenderer.send('already-exist'),
    tabelaExistente: () => ipcRenderer.send('tabela-existente'),
    tabelaSemNome: () => ipcRenderer.send('tabela-sem-nome'),
    confirm: () => ipcRenderer.invoke('confirm')
})
