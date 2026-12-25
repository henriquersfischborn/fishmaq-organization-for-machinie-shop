![Electron](https://img.shields.io/badge/Electron-35-47848F?logo=electron&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)

# Fishmaq — Organização de tabelas de preço

**Aplicativo desktop desenvolvido para a Fishmaq Comercial organizar os catálogos de seus produtos e seus preço, ajustar valores em lote e gerar a lista final em PDF para impressão.**

Antes, cada tabela de preço era mantida e recalculada manualmente. Este processo de ajuste de preços item a item se mostrava lento e trabalhoso. O Fishmaq concentra os catálogos em um banco local, aplica reajustes de forma consistente e produz a lista pronta para imprimir em poucos cliques.

## Sobre o projeto

Uma loja de peças de máquina trabalha com listas de preço diferentes para cada produto e modelo. Cada **referência** (divisão geral de um produto, por exemplo: Porcas, pafusos e etc) tem as suas próprias **tabelas** (modelos de subdivisões de cada produto) e cada tabela é uma lista de **linhas** com código, descrição e preço (modelos específico de cada tipo de peça).

O que dá trabalho nesse modelo não é cadastrar, é **reajustar**: quando o fornecedor aumenta 8% ou quando um cliente renegocia um valor fixo, é preciso recalcular dezenas de linhas sem deixar nada escapar. O sistema foi construído em torno disso:

- o reajuste é realizado por tabela inteira ou só pelas linhas marcadas, em valor fixo ou percentual, aumentando ou reduzindo;
- a edição célula a célula continua disponível para o caso pontual, com duplo clique direto na tabela;
- a saída é o papel: seleciona-se as tabelas e o PDF é gerado no formato de impressão A4.

Tudo roda offline, em uma única janela, sobre um arquivo SQLite local.

## Funcionalidades

### Referências

- Criação, renomeação e exclusão de referências.
- Nome único por referência, garantido pelo banco.
- Excluir uma referência remove junto todas as suas tabelas e linhas.

### Tabelas

- Criação e exclusão de tabelas dentro de uma referência.
- Nome único dentro da referência — o mesmo nome pode existir em referências diferentes.
- Uma referência pode ter quantas tabelas forem necessárias.

### Linhas

- Inclusão de linhas informando código, descrição e preço.
- Edição de qualquer célula com duplo clique, direto na tabela.
- Exclusão das linhas marcadas, em uma ou em várias tabelas de uma vez.
- Preços aceitam o formato brasileiro (`1.234,56`) e são exibidos com separador de milhar.

### Reajuste de preços

- Por **tabela inteira** ou apenas pelas **linhas marcadas**.
- Por **valor fixo** (`+` / `-`) ou por **percentual** (`%`).
- Aumento ou redução, com piso em zero — nenhum preço fica negativo.

### Impressão

- Seleção das tabelas que vão para o papel.
- PDF A4 com o cabeçalho da empresa, o nome da referência e o título de cada tabela.
- Linhas zebradas e quebra de página que nunca corta uma tabela no meio.

## Tecnologias

| Tecnologia | Função no projeto |
| --- | --- |
| Electron 35 | Aplicativo desktop: janela, navegação entre telas e diálogos do sistema |
| JavaScript (vanilla) | Interface sem framework — o DOM é montado diretamente a partir dos dados |
| HTML + CSS | Três telas: referências, tabelas e o modelo de impressão do PDF |
| SQLite | Banco de dados local em um único arquivo, sem servidor |
| Prisma 6 | Modelagem, migrações versionadas e acesso ao banco |



## Autor

**Henrique da Rosa Fischborn** — desenvolvedor do projeto.


- E-mail: [henriquersfischborn@gmail.com](mailto:henriquersfischborn@gmail.com)
- GitHub: [@henriquersfischborn](https://github.com/henriquersfischborn)
- Instagram: [@cxararangua](https://instagram.com/cxararangua)

<!--
## Demonstração

Quando houver capturas de tela, adicione-as nesta seção, por exemplo:

<figure>
  <img src="./screenshots/referencias.png" alt="Lista de referências">
  <figcaption>Tela inicial com as referências cadastradas.</figcaption>
</figure>

---
<figure>
  <img src="./screenshots/tabelas.png" alt="Tabelas de uma referência">
  <figcaption>Tabelas de uma referência, com o painel de reajuste aberto.</figcaption>
</figure>

---
<figure>
  <img src="./screenshots/pdf.png" alt="PDF gerado">
  <figcaption>Lista pronta para impressão.</figcaption>
</figure>
-->
