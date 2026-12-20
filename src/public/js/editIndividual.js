
function replaceIndividual(th) {
    let inBlur = false
    
    const oldText = th.innerText
    th.innerHTML = ''
    
    const input = document.createElement('input')
    input.className = 'input-add-row'
    input.type = 'text'
    input.value = oldText
    
    th.appendChild(input)
    input.focus()
    
    async function disfocus(event) {
        if (inBlur) {
            inBlur = false
        } else {

            const id = event.target.parentElement.parentElement.firstChild.innerText
            
            const table = event.target.parentElement.parentElement.parentElement.parentElement.firstChild.innerText + '_' + document.getElementById('titleReference').innerText
            
            const x = Array.from(event.target.parentElement.parentElement.querySelectorAll('th')).indexOf(event.target.parentElement)
            
            const type = event.target.parentElement.parentElement.parentElement.firstChild.querySelectorAll('td')[x-1].innerText
            
            if (type == 'preço' && isNaN(Number(event.target.value.replace(/\./g, '').replace(',', '.')))) {
                inBlur = true
                await api.isNan()
                input.focus()
            } else {
    
                await api.editIndividual(event.target.value, table, id, type)
    
                input.removeEventListener('blur', disfocus)
                th.removeChild(input)
    
                let value = event.target.value
                
                if (type == 'preço') {
                    if (!(isNaN(Number(event.target.value.replace(/\./g, '').replace(',', '.'))))) {
                        if (Number(event.target.value.replace(/\./g, '').replace(',', '.')) == 0) {
                            value = ''
                        } else {
                            
                            value = event.target.value == null || event.target.value == '' ? event.target.value : Number(event.target.value.replace(/\./g, '').replace(',', '.')).toLocaleString('pt-BR', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            });
                        }
                    }
                }
    
    
                th.innerText = value

                const isBlank = Array.from(th.parentElement.querySelectorAll(('th'))).filter(el => el.className != 'thinput' && el.className != 'thid').every(el => el.innerText == '')
                
                if (isBlank) {
                    const idBlank = Array.from(th.parentElement.querySelectorAll(('.thid')))[0].innerText
    
                    const titleBlank = th.parentElement.parentElement.parentElement.querySelector('.titleTable').innerText
    
                    const x = titleBlank + '_' + document.getElementById('titleReference').innerText
    
                    const objForDelete = {
                        [x]: [String(idBlank)]
                    }
                    deleteItens([], objForDelete)
                }
                
            }
        }
        
        
    }

    input.addEventListener('blur', disfocus)
    
    function i(event) {
        if (event.key == 'Enter') {
            disfocus(event)
            input.removeEventListener('keydown', i)
        }
    }

    input.addEventListener('keydown', i)
}

document.addEventListener('dblclick', (event) => {
    if (event.target.className != 'thinput' && event.target.tagName == 'TH') {
        replaceIndividual(event.target)
    }
})

// document.createElement