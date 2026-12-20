async function confirm(ref) {
    
    const res = await api.confirm()

    if (res.response == 0) {
        
        await api.deleteTablesRef(ref.firstChild.innerText)
        
        await api.deleteReference(ref.firstChild.innerText)
        

        document.getElementById('references').removeChild(ref)
    }
}

document.addEventListener('click', (event) => {
    if (event.target.className == 'trashRef') {
        confirm(event.target.parentElement.parentElement)
    }
})