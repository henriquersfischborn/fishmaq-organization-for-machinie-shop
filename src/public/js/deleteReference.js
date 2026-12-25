async function confirm(ref) {
    
    const res = await api.confirm()

    if (res.response == 0) {

        // As tabelas e linhas da referência saem junto por ON DELETE CASCADE.
        await api.deleteReference(ref.firstChild.innerText)


        document.getElementById('references').removeChild(ref)
    }
}

document.addEventListener('click', (event) => {
    if (event.target.className == 'trashRef') {
        confirm(event.target.parentElement.parentElement)
    }
})