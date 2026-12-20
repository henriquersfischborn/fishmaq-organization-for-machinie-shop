let xe = false
async function x() {
    const tables = await api.getTablesPDF()


    const body = document.getElementById('tables')
    const keys = Object.keys(tables)

    let nameRefrence = await api.receiveTable()
    nameRefrence = nameRefrence[1]

    
    for (let i = 0 ; i < keys.length ; i++) {
        let txtTitle = keys[i].split('_')
        txtTitle.pop()
        txtTitle = txtTitle.join()

        const divTable = document.createElement('div')
        divTable.className = 'div-table'

        const tr2title = document.createElement('tr')
        const th2title = document.createElement('th')
        th2title.colSpan = '3'
        th2title.innerText = nameRefrence
        th2title.className = 'title-table'
        tr2title.appendChild(th2title)

        const trtitle = document.createElement('tr')
        const thtitle = document.createElement('th')
        thtitle.colSpan = '3'
        thtitle.innerText = txtTitle
        thtitle.className = 'title-table'
        trtitle.appendChild(thtitle)

        
        const table = document.createElement('table')

        const thead = document.createElement('thead')
        const tbody = document.createElement('tbody')

        const thtr = document.createElement('tr')
        
        const thcod = document.createElement('th')
        thcod.innerText = 'código'
        thcod.className = 'th1'

        const thdesc = document.createElement('th')
        thdesc.innerText = 'descrição'
        thdesc.className = 'th2'

        const thpri = document.createElement('th')
        thpri.innerText = 'preço'
        thpri.className = 'th3'

        thtr.appendChild(thcod)
        thtr.appendChild(thdesc)
        thtr.appendChild(thpri)   

        thead.appendChild(tr2title)
        thead.appendChild(trtitle)
        thead.appendChild(thtr)
        table.appendChild(thead)

        tables[keys[i]].forEach((el) => {
            const tdtr = document.createElement('tr')

            const tdcod = document.createElement('td')
            tdcod.innerText = el.codigo
            tdcod.style.widtd = '20%'

            const tddesc = document.createElement('td')
            tddesc.innerText = el.descricao

            const tdpri = document.createElement('td')
            if (el.preco == 0) {
                tdpri.innerText = ''
            } else {
                tdpri.innerText = el.preco == null || el.preco == '' || isNaN(el.preco) ? el.preco : el.preco.toLocaleString('pt-BR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                });
            }
            
            tdpri.style.widtd = '15%'

            if (xe) {
                tdcod.className = 'blue'
                tddesc.className = 'blue'
                tdpri.className = 'blue'
            } else {
                tdcod.className = 'red'
                tddesc.className = 'red'
                tdpri.className = 'red'
            }
            xe = !xe

            tdtr.appendChild(tdcod)
            tdtr.appendChild(tddesc)
            tdtr.appendChild(tdpri)   
            
            tbody.appendChild(tdtr)
            table.appendChild(tbody)
        });

        
        divTable.appendChild(table)
        body.appendChild(divTable)
    }    
}

x()