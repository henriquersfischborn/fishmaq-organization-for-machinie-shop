function able() {
    const btns = Array.from(document.querySelectorAll('.Interactivebtn'))
    const ths = Array.from(document.querySelectorAll('.thinput'))
    const tds = Array.from(document.querySelectorAll('.tdinput'))

    
    const x = tds.some((el) => {
        
        if (el.firstChild.checked && !(el.parentElement.parentElement.querySelector('.thinput') == null)) {
            return true
        }
    })
    
    if (x) {
        btns[0].classList.remove('disable')
        btns[1].classList.remove('disable')
        btns[2].classList.remove('disable')
    } else {
        btns[0].classList.add('disable')
        btns[1].classList.add('disable')
        btns[2].classList.add('disable')
    }

    if (
        tds.some((el) => {  
            if (el.firstChild.checked && (el.parentElement.parentElement.querySelector('.thinput') == null)) {
                return true
            }
        })
    ) {
        btns[2].classList.remove('disable')
    }

    const tdsN = tds.filter((el) => {
        if (el.firstChild.checked == false) {
            return true
        }
    })

    const a = []
    tdsN.forEach((el) => {
        const z = Array.from(el.parentElement.parentElement.querySelectorAll('.thinput')).some((el2) => {
            return el2.firstChild.checked === true
        })

        a.push(z)
    })
    
    if (
        a.some((el) => {
            if (el === true) {
                return true
            }
        })
    ) {
        btns[1].classList.add('disable')
    }

    const y = ths.some((el) => {
        if (el.firstChild.checked) {
            return true
        }
    })


    if (y) {
        btns[0].classList.remove('disable')
        btns[2].classList.remove('disable')
    }
}

document.addEventListener('click', (event) => {
    if (event.target.className == 'tdinput' || event.target.className == 'thinput') {
        event.target.firstChild.checked = !event.target.firstChild.checked
    }    
    if (event.target.className == 'tdinput' || event.target.parentElement.className == 'tdinput') {
        const inputs = Array.from(event.target.parentElement.parentElement.parentElement.querySelectorAll('.thinput'))
        const state = event.target.tagName == 'INPUT' ? event.target.checked : event.target.firstChild.checked
        inputs.forEach((el) => {
            el.firstChild.checked = state
        })

        able()
    } else if (event.target.className == 'thinput' || event.target.parentElement.className == 'thinput') { 
        const last = Array.from(event.target.parentElement.parentElement.parentElement.querySelectorAll('.thinput')).every((el) => {
            if (el.firstChild.checked) {
                return true
            }
        })

        event.target.parentElement.parentElement.parentElement.querySelectorAll('.tdinput')[0].firstChild.checked = last
        

        able()  
    }
})