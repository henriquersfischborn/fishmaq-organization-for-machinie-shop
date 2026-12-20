let rowsIds = {}

function visibility (event) {
    const editDiv = document.getElementById('edit-price-div')



    if (event.target.id == 'edit' || event.target.parentElement.id == 'edit') {
        if (editDiv.classList.contains('unvisible')) {
            editDiv.classList.remove('unvisible')
            document.getElementById('edit-price-input').focus()
            rowsIds = {}
        } else {
            editDiv.classList.add('unvisible')
            rowsIds = {}
        }
    } else if (event.target.id == '' || !(event.target.id == 'edit-price-div' || event.target.parentElement.id == 'edit-price-div' || event.target.parentElement.parentElement.id == 'edit-price-div' || event.target.parentElement.parentElement.parentElement.id == 'edit-price-div')) {
        editDiv.classList.add('unvisible')
        rowsIds = {}
    }
    
}

function action(act) {
    const ref = document.getElementById('titleReference').innerText
    const tds = Array.from(document.getElementById('tables').querySelectorAll('.tdinput'))
    
    const tables = tds.filter((el) => {
        if (el.firstChild.checked) {
            return el
        }
    }).map((el) => {
        return el.parentElement.parentElement.parentElement.firstChild.innerText + '_' + document.getElementById('titleReference').innerText
    })

    const tdsN = tds.filter((el) => {
        if (!el.firstChild.checked) {
            return el
        }
    })
    
    

    
    
    const x = tdsN.filter((el) => {
        if (
            Array.from(el.parentElement.parentElement.querySelectorAll('.thinput')).some((el2) => {
                if (el2.firstChild.checked) {
                    return true
                }
            })
        ) {
            return el
        }
    }).forEach((el) => {
        Array.from(el.parentElement.parentElement.querySelectorAll('.thinput')).filter((el2) => {
            if (el2.firstChild.checked) {
                return el2
            }
        }).forEach((el2) => [
            (rowsIds[(el.parentElement.parentElement.parentElement.querySelector('.titleTable').innerText) + '_' + ref]??= []).push(el2.parentElement.firstChild.innerText)
        ])
    })

    async function createPDF(tabs) {
        await api.createPDF(tabs)
    }

    
    
    
    switch (act) {
        case 'doc': 
        createPDF(tables)
        break 
        case 'editPrice': 
        document.removeEventListener('click', visibility)
        document.addEventListener('click', visibility)
        
        console.log('info: ', rowsIds)
        tablesEdit = tables
        rowsEdit = rowsIds

        document.getElementById('t6').removeEventListener('click', aply)
        document.getElementById('t6').addEventListener('click', aply)

        break 
        case 'trashWhite': 
            deleteItens(tables, rowsIds)
        break 
    }
}


Array.from(document.querySelectorAll('.Interactivebtn')).forEach((el) => {
    el.addEventListener('click', (event) => {
        if (event.target.tagName == 'IMG') {
            if (!event.target.parentElement.classList.contains('disable')) {
                action(event.target.src.split('/').at(-1).split('.')[0])
            }
        } else {
            if (!event.target.parentElement.classList.contains('disable')) {
                action(event.target.firstElementChild.src.split('/').at(-1).split('.')[0])
            }
        }
    })
})

//aply