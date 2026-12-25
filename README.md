![Electron](https://img.shields.io/badge/Electron-35-47848F?logo=electron&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)

# Fishmaq — Organização de tabelas de preço

**Aplicativo desktop desenvolvido para a Fishmaq Comercial organizar os catálogos de preço de cada cliente, ajustar valores em lote e gerar a lista final em PDF para impressão.**

Antes, cada tabela de preço era mantida e recalculada manualmente. Ajustar preços item a item é lento e fácil de errar — basta um valor digitado no lugar errado para a lista inteira sair comprometida. O Fishmaq concentra os catálogos em um banco local, aplica reajustes de forma consistente e produz a lista pronta para imprimir em poucos cliques.

## Sobre o projeto

Uma loja de peças de máquina trabalha com listas de preço diferentes para cada cliente. Cada **referência** (um cliente ou catálogo) tem as suas próprias **tabelas** — peças, serviços, linha de reposição — e cada tabela é uma lista de **linhas** com código, descrição e preço.

O que dá trabalho nesse modelo não é cadastrar, é **reajustar**: quando o fornecedor aumenta 8% ou quando um cliente renegocia um valor fixo, é preciso recalcular dezenas de linhas sem deixar nada escapar. O sistema foi construído em torno disso:

- o reajuste é uma operação de primeira classe — por tabela inteira ou só pelas linhas marcadas, em valor fixo ou percentual, aumentando ou reduzindo;
- a edição célula a célula continua disponível para o caso pontual, com duplo clique direto na tabela;
- a saída é o papel: seleciona-se as tabelas e o PDF é gerado no formato de impressão A4, com cabeçalho da empresa e linhas zebradas.

Tudo roda offline, em uma única janela, sobre um arquivo SQLite local — sem servidor, sem login, sem dependência de internet.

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

## Banco de dados

Três tabelas, com exclusão em cascata de cima para baixo:

```
referencias  ──<  tabelas  ──<  linhas
   (nome)        (nome)      (codigo, descricao, preco)
```

Nenhuma tabela do SQLite é criada em tempo de execução: criar uma tabela na interface é um `INSERT`, e o schema evolui apenas por migração versionada.

Para alterar o schema, edite `prisma/schema.prisma` e gere a migração:

```bash
npx prisma migrate dev --name <descricao>
```

## Como rodar

```bash
npm install
cp .env.example .env     # no Windows: copy .env.example .env
npm run db:setup         # aplica as migrações (e migra um banco do modelo antigo, se existir)
npm start
```

O `db:setup` é idempotente: em um banco já atualizado, apenas aplica migrações pendentes. Ao migrar um banco antigo, ele guarda uma cópia em `prisma/database.sqlite.legacy-backup-*` antes de qualquer alteração.

```bash
npm test                 # verifica o schema contra um banco temporário
```

## Autor

**Henrique da Rosa Fischborn** — desenvolvedor do projeto.

- GitHub: [@henriquersfischborn](https://github.com/henriquersfischborn)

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
