//create
async function writeTable() {
    const oldText = document.getElementById('oldText')
    
    const input = document.createElement('input')
    input.type = 'text'
    input.id = 'nameNewTable'

    function disfocus() {
        const tt = document.createElement('h3')
        tt.innerText = 'Adicionar tabela'
        tt.id = 'oldText'
        document.getElementById('addTable').firstElementChild.replaceChild(tt, input)
    }

    input.removeEventListener('blur', disfocus)
    input.addEventListener('blur', disfocus)

    async function i(event) {
        if (event.key == 'Enter') {
            const nome = event.target.value.trim()

            if (nome == '') {
                await api.tabelaSemNome()
            } else {
                const referenciaId = document.getElementById('titleReference').innerText
                const res = await api.addTable(nome, referenciaId)

                if (res.ok) {
                    const body = document.getElementById('tables')
                    const obj = {}
                    obj[nome] = []

                    createTable(body, obj, nome)
                } else if (res.motivo == 'duplicada') {
                    await api.tabelaExistente()
                }
            }

            event.target.blur()
        }
    }
    
    input.removeEventListener('keydown', i)
    input.addEventListener('keydown', i)

    document.getElementById('addTable').firstElementChild.replaceChild(input, oldText)
    input.focus()
}


document.getElementById('addTable').addEventListener('dblclick', writeTable)

//addTable