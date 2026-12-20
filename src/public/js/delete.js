async function deleteItens(tables, rows) {
    console.log('tabelas', tables)
    console.log('linhas', rows)

    let h3 = Array.from(document.querySelectorAll('.titleTable'))
    const ref = document.getElementById('titleReference').innerText
    const body = document.getElementById('tables')

    await api.deleteTables(tables)

    h3 = h3.filter((el) => {
        if (tables.indexOf(el.innerText + '_' + ref) != -1) {
            return true
        }
    })

    h3.forEach((el) => {
        body.removeChild(el.parentElement.parentElement)
    })

    await api.deleteRows(rows)

    const keys = Object.keys(rows)

    if (keys.length > 0) {
      for (let i = 0 ; i < keys.length ; i++) {
        let ttable = keys[i].split('_') 
        ttable.pop()
        ttable = ttable.join()

        let table = Array.from(document.querySelectorAll('.titleTable')).filter((el) => {
            if (el.innerText == ttable) {
                return true
            }
        })
        table = table[0]
        
        

        for (let x = 0 ; x < rows[ttable + '_' + ref].length ; x++) {
          
          const id = rows[ttable + '_' + ref][x]
          
          
          
          const thid = Array.from(table.parentElement.parentElement.lastChild.lastChild.querySelectorAll('.thid')).filter((el) => {
            console.log(el)
            if (el.innerText == id) {
                return true
            }
          })
          

          table.parentElement.parentElement.lastChild.lastChild.removeChild(thid[0].parentElement)          
        }
      }
    }
}