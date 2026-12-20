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
            await api.addTable(event.target.value, document.getElementById('truelytitleReference').innerText, document.getElementById('titleReference').innerText)
            
            const body = document.getElementById('tables')
            const obj = {}
            obj[`${event.target.value}_${document.getElementById('titleReference').innerText}`] = []
            
            const x = Array.from(document.querySelectorAll('.titleTable')).map((el) => {
                return el.innerText
            })

            
            if (x.indexOf(event.target.value) == -1 && !(event.target.value == '') && !(event.target.value.split('/').length > 1)) {
                createTable(body, obj, `${event.target.value}_${document.getElementById('titleReference').innerText}`)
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