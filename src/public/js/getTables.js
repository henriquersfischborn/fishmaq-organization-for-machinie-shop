function createTable(body, tables, text) {
    let textTitle = text
    const textEls = tables[textTitle]

    textTitle = textTitle.split('_')
    textTitle.pop()
    textTitle.join()

    const divTable = document.createElement('div')
    divTable.className = 'divTable'
    
    const div01 = document.createElement('div')
    div01.className = 'div01'
    const plusH2 = document.createElement('h2')
    plusH2.innerText = '+'
    plusH2.className = 'plusH2'
    div01.appendChild(plusH2)

    
    const div02 = document.createElement('div')
    const titleTable = document.createElement('h3')
    titleTable.className = 'titleTable'
    titleTable.innerText = textTitle
    div02.appendChild(titleTable)

    const table = document.createElement('table')
    table.className = 'table'
    
    const tableHeader = document.createElement('tr')

    const tdinput = document.createElement('td')
    const input = document.createElement('input')
    tdinput.className = 'tdinput'
    input.type = 'checkbox'
    tdinput.appendChild(input)
    tableHeader.appendChild(tdinput)

    const td1 = document.createElement('td')
    td1.innerText = 'código'
    td1.className = 'td1'
    tableHeader.appendChild(td1)

    const td2 = document.createElement('td')
    td2.innerText = 'descrição'
    td2.className = 'td2'
    tableHeader.appendChild(td2)

    const td3 = document.createElement('td')
    td3.innerText = 'preço'
    td3.className = 'td3'
    tableHeader.appendChild(td3)

    table.appendChild(tableHeader)

    textEls.forEach((el) => {
        const tr = document.createElement('tr')
        
        const tdid = document.createElement('th')
        tdid.innerText = el.id
        tdid.hidden = true
        tdid.className = 'thid'
        tr.appendChild(tdid)

        const thinput = document.createElement('th')
        thinput.className = 'thinput'
        const input2 = document.createElement('input')
        input2.type = 'checkbox'
        input2.style.margin = '0px'
        
        thinput.appendChild(input2)
        tr.appendChild(thinput)
        
        const th1 = document.createElement('th')
        th1.innerText = el.codigo
        tr.appendChild(th1)

        const th2 = document.createElement('th')
        th2.innerText = el.descricao
        tr.appendChild(th2)

        const th3 = document.createElement('th')
        if (el.preco == 0) {
            th3.innerText = ''
        } else {
            th3.innerText = el.preco == null || el.preco == '' || isNaN(el.preco) ? el.preco : el.preco.toLocaleString('pt-BR', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
        th3.classList = 'th3'
        

        tr.appendChild(th3)

        table.appendChild(tr)
    });

    div02.appendChild(table)

    divTable.appendChild(div01)
    divTable.appendChild(div02) 

    body.appendChild(divTable)
}


async function getTableNow() {
    const reference = await api.receiveTable()
    document.title = reference[1]
    document.getElementById('titleReference').innerText = reference[0]
    document.getElementById('truelytitleReference').innerText = reference[1]



    const body = document.getElementById('tables')
    
    const tables = await api.getTables(String(reference[1]), String(reference[0])) 

    
    
    for (let i = 0; i < Object.keys(tables).length ; i++) {
        
        createTable(body, tables, Object.keys(tables)[i])
    }
}

getTableNow()

async function goToHome() {
    await api.goToHome()
}

document.querySelector('.toHome').addEventListener('click', goToHome)
document.querySelector('.toHome').addEventListener('click', goToHome)

