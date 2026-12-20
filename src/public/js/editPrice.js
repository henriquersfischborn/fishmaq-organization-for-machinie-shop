let tablesEdit
let rowsEdit 

document.getElementById('t3').classList.add('actived')
document.getElementById('t4').classList.add('actived')

function active(el) {
    Array.from(el.parentElement.querySelectorAll('h2')).forEach((el2) => {
        el2.classList.remove('actived')
    })
    el.classList.add('actived')
}

document.addEventListener('click', (event) => {
    if (event.target.id == 't2'|| event.target.id == 't3' || event.target.id == 't4' || event.target.id == 't5') {
        active(event.target)
    }
})

async function aply() {
    
    
    const value = document.getElementById('edit-price-input').value
    const method = Array.from(document.querySelectorAll('.actived'))[0].innerText
    const action = Array.from(document.querySelectorAll('.actived'))[1].innerText

    if (value == '') {
        document.getElementById('edit-price-input').focus()
    } else {
        document.getElementById('edit-price-div').classList.add('unvisible')


        await api.editTables(tablesEdit, value, method, action)
        const ref = document.getElementById('titleReference').innerText
        
        const x = Array.from(document.querySelectorAll('.titleTable')).filter((el2) => {
            if (tablesEdit.indexOf(el2.innerText + '_' + ref) != -1) {
                return true
            }
        })
        
        if (method == '+') {
            if (action == 'Aumentar') {
                x.forEach((el) => {
                    
                    Array.from(el.parentElement.querySelectorAll('.th3')).forEach((el2) => {
                        console.log(el2)
                        console.log(Number(value))

                        el2.innerText = Number(el2.innerText.replace(/\./g, '').replace(',', '.')) + Number(value)
                    })
                })
            } else {
                x.forEach((el) => {
                    Array.from(el.parentElement.querySelectorAll('.th3')).forEach((el2) => {
                        el2.innerText = (Number(el2.innerText.replace(/\./g, '').replace(',', '.')) - Number(value)) <= 0 ? 0 : Number(el2.innerText.replace(/\./g, '').replace(',', '.')) - Number(value)
                    })
                })
            }
        } else if (method == '%') {
            if (action == 'Aumentar') {
                x.forEach((el) => {
                    Array.from(el.parentElement.querySelectorAll('.th3')).forEach((el2) => {
                        el2.innerText = Number(el2.innerText.replace(/\./g, '').replace(',', '.')) + Number(el2.innerText.replace(/\./g, '').replace(',', '.'))*Number(value)/100
                    })
                })
            } else {
                x.forEach((el) => {
                    Array.from(el.parentElement.querySelectorAll('.th3')).forEach((el2) => {
                        (el2.innerText = Number(el2.innerText.replace(/\./g, '').replace(',', '.')) - Number(el2.innerText.replace(/\./g, '').replace(',', '.'))*Number(value)/100) <= 0 ? 0 : Number(el2.innerText.replace(/\./g, '').replace(',', '.')) - Number(el2.innerText.replace(/\./g, '').replace(',', '.'))*Number(value)/100  
                    })
                })
            }
        }
        

    
        x.forEach((e) => {
          
            Array.from(e.parentElement.querySelectorAll('.th3')).forEach((el) => {
                if (el.innerText == 0) {
                    el.innerText = ''
                } else {
                    el.innerText = Number(el.innerText).toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    });
                }
          })
            
        })

        

        await api.editRows(rowsEdit, value, method, action)

        const keys = Object.keys(rowsEdit)


        const tables = []
        const rows = []

        keys.forEach((el) => {
            let y = el.split('_')
            y.pop()
            y.join()
            
            tables.push(
                Array.from(Array.from(document.querySelectorAll('.titleTable')).filter((el2) => {
                    if (el2.innerText == y) {
                        return true
                    }
                })[0].parentElement.lastChild.querySelectorAll('.thid')).filter((el2) => {
                    if (rowsEdit[el].indexOf(el2.innerText) != -1) {
                        return true
                    }
                }).map((el2) => {
                    console.log(el2.parentElement)

                    return el2.parentElement.lastChild
                })
            )
        })


        console.log(tables)


        tables.forEach((el) => {
            el.forEach((el2) => {
                const oldValue = Number(el2.innerText.replace(/\./g, '').replace(',', '.'))

                if (method == '+') {
                    if (action == 'Aumentar') {
                        el2.innerText = oldValue + Number(value)
                    } else {
                        el2.innerText = oldValue - Number(value)
                    }
                } else if (method == '%') {
                    if (action == 'Aumentar') {
                        el2.innerText = oldValue + Number(value) * oldValue/100
                    } else {
                        el2.innerText = oldValue - Number(value) * oldValue/100
                    }
                }

                if (el2.innerText <= 0) {
                    el2.innerText = ''
                } else {
                    el2.innerText = Number(el2.innerText).toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                    });
                }

            })
        })
        
        
    }
}

