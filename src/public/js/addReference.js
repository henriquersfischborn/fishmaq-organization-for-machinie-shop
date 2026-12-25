

async function writeReference() {
    let inBlur = false

    const oldText = document.getElementById('oldText')
    
    const input = document.createElement('input')
    input.type = 'text'
    input.id = 'nameNewTable'

    async function disfocus() {
        if (inBlur) {
            inBlur = false
        } else {
            const nome = input.value.trim()

            if (
                Array.from(document.querySelectorAll('.name-reference')).map((el) => {
                    return el.innerText
                }).indexOf(nome) != -1
            ) {
                await api.alreadyExist()
            } else {
                if (nome != '') {
                    const ref = await api.createReference(nome)

                    console.log(ref)

                    createReference(document.getElementById('references'), ref)
                }

                const tt = document.createElement('h3')
                tt.innerText = 'Adicionar referência'
                tt.id = 'oldText'
                document.getElementById('add-reference').firstElementChild.replaceChild(tt, input)
            }
        }

    }

    input.removeEventListener('blur', disfocus)
    input.addEventListener('blur', disfocus)

    async function i(event) {
        if (event.key == 'Enter') {
            event.target.blur()
        }   
    }
    
    input.removeEventListener('keydown', i)
    input.addEventListener('keydown', i)

    document.getElementById('add-reference').firstElementChild.replaceChild(input, oldText)
    input.focus()
}


document.getElementById('add-reference').addEventListener('dblclick', writeReference)

