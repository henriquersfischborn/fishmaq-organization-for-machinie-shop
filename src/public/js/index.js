function createReference(body, el) {
    const hidden = document.createElement('h1')
    hidden.className = 'idReference'
    hidden.hidden = true
    hidden.innerText = el.id
    
    const div = document.createElement('div')
    div.className = 'reference'

    const div2 = document.createElement('div')
    div2.style.height = '100%'
    div2.style.gap = '10px'
    div2.style.alignItems = 'center'


    const name = document.createElement('h3')
    name.innerText = el.nome
    name.className = 'name-reference'
    name.style.wordBreak = 'break-word'
    name.style.whiteSpace = 'normal'
    name.style.maxWidth = '100%'

    

    const edit = document.createElement('img')
    edit.src = `../public/imgs/edit.png`
    edit.className = 'editRef'
    edit.style.height = '40%'
    edit.style.width = 'auto'

    const trash = document.createElement('img')
    trash.src = `../public/imgs/trash.png`
    trash.style.height = '40%'
    trash.className = 'trashRef'
    trash.style.width = 'auto'


    div.appendChild(hidden)
    div.appendChild(name)
    div2.appendChild(edit)
    div2.appendChild(trash)
    div.appendChild(div2)
    
    body.appendChild(div)
}

async function addReferences() {
    const references = await api.getReferences() 
    const body = document.getElementById('references')

    console.log(references)
    references.forEach((el) => {
        createReference(body, el)
    });

    document.addEventListener('click', async (event) => {
        if (event.target.className != 'blocked') {
            if (event.target.className == 'reference') {     
                await api.joinTables(String(event.target.firstChild.innerText), String(event.target.children[1].innerText))
            } else if(event.target.className == 'name-reference') {    
                await api.joinTables(String(event.target.parentElement.firstChild.innerText), String(event.target.innerText))
            }
        }
        
    })
}

addReferences()