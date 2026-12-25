async function createPreviousRow(body, title) {
    const tr1 = document.createElement('tr')

    const thNull = document.createElement('th')
    thNull.style.backgroundColor = '#d8d8d8'
    tr1.appendChild(thNull)

    for (let i = 0 ; i < 3 ; i++) {
        const th = document.createElement('th')
        th.className = 'th-add-row'
        th.style.backgroundColor = '#d8d8d8'
        const input = document.createElement('input')
        input.className = 'input-add-row'
        input.type = 'text'

        th.appendChild(input)
        tr1.appendChild(th)
    }
    
    async function createRow() {
        const datas = Array.from(document.querySelectorAll('.input-add-row')).map((el) => {
            return el.value
        })
        
        if (datas.every((el) => {
            return el.trim() == ''
        })) {
            body.removeChild(tr1)
        } else {
            const nomeTabela = title
            const referenciaId = document.getElementById('titleReference').innerText

            const precoTexto = String(datas[2]).trim()
            const preco = precoTexto == ''
                ? null
                : Number(precoTexto.includes(',') ? precoTexto.replace(/\./g, '').replace(',', '.') : precoTexto)

            if (preco !== null && Number.isNaN(preco)) {
                await api.isNan()
            } else {
                const newRow = await api.addRow(referenciaId, nomeTabela, datas)
                
                newRow.forEach((el) => {
                    const tr = document.createElement('tr')
                    
                    const thid = document.createElement('th')
                    thid.innerText = el.id
                    thid.hidden = true
                    thid.className = 'thid'
                    tr.appendChild(thid)
            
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
                    th3.innerText = el.preco == null || el.preco == '' || isNaN(el.preco) ? el.preco : el.preco.toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      });

                    th3.className = 'th3'
            
                    tr.appendChild(th3)
            
                    body.appendChild(tr)
                });
    
                body.removeChild(tr1)

            }


        }
    }

    function i(event) {
        if (event.target.className != 'input-add-row') {
            createRow()

            document.removeEventListener('click', i)
        }
    }

    function i2(event) {
        if (event.key == 'Enter') {
            createRow()

            tr1.removeEventListener('kewdown', i2)
        }
    }


    document.addEventListener('click', i)

    body.insertBefore(tr1, body.querySelectorAll('tr')[1])
    tr1.addEventListener('keydown', i2)

    tr1.querySelectorAll('th')[1].firstChild.focus()
}

document.addEventListener('click', (event) => {
    if (event.target.className == 'plusH2') {
        createPreviousRow(event.target.parentElement.parentElement.querySelector('.table'), event.target.parentElement.parentElement.querySelector('.titleTable').innerText)
    }
})