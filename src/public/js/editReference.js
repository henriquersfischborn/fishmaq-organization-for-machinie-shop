function edit(body, ref) {
    console.log(ref)

    const nomeAtual = ref.innerText

    const input = document.createElement('input')
    input.className = 'input-add-row'
    input.type = 'text'
    input.value = ref.innerText
    input.style.height = '50%'
    input.style.width = '70%'

    ref.parentElement.classList.add('blocked')

    body.replaceChild(input, ref)

    input.focus()

    async function disfocus() {
        const res = await api.editReference(input.parentElement.firstChild.innerText, input.value)

        if (!res.ok && res.motivo == 'duplicada') {
            await api.alreadyExist()
        }

        const h3 = document.createElement('h3')
        h3.className = 'name-reference'
        h3.innerText = res.ok ? input.value.trim() : nomeAtual

        input.parentElement.classList.remove('blocked')

        body.replaceChild(h3, input)
    }

    input.removeEventListener('blur', disfocus)
    input.addEventListener('blur', disfocus)

    input.addEventListener('keydown', (event) => {
        if (event.key == 'Enter') {
            input.blur()
        }
    })
}

document.addEventListener('click', (event) => {
    if (event.target.className == 'editRef') {
        edit(event.target.parentElement.parentElement, event.target.parentElement.parentElement.querySelector('.name-reference'))
    }
})
