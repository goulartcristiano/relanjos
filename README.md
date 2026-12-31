# Gerador de Relatórios APH

Aplicação web local para geração de relatórios técnicos de Atendimento Pré-Hospitalar, com duas áreas de checklist integradas:

- **Relatório APH**
- **Checklist VTR**
- **Checklist Almoxarifado**
- **Livro Digital**

Tudo funciona no navegador, sem IA e sem backend. Os dados ficam salvos no próprio dispositivo via `localStorage`.

## Visão geral

A aplicação foi pensada para equipes de socorro em área portuária. O fluxo principal é:

1. preencher os dados do atendimento;
2. gerar o relatório localmente;
3. revisar e copiar o texto final;
4. conferir os checklists de VTR e Almoxarifado;
5. gerar relatórios de faltantes quando necessário.

## Recursos

- Formulário completo de ocorrência APH
- Relatório técnico gerado localmente, sem IA
- Relatório editável antes de copiar
- Copiar relatório com um clique
- Dois checklists operacionais:
  - **Checklist VTR**
  - **Checklist Almoxarifado**
- Livro Digital para registrar turno, equipe, checklists enviados, bafômetro, ocorrências e alterações
- Geração, edição, cópia e envio do Livro Digital pelo WhatsApp
- Navegação por abas com slide horizontal
- Campos condicionais conforme contexto do atendimento
- Campos de data amigáveis para celular, com máscara `dd/mm/aaaa`
- Salvamento automático no navegador com `localStorage`
- Validação de campos essenciais e da linha do tempo J
- Botão discreto para voltar ao topo

## Como usar

### 1. Relatório APH

1. Abra a aba **Relatório APH** no topo.
2. Preencha os dados da ocorrência.
3. Selecione o contexto do atendimento, a situação da vítima e o destino após o APH.
4. Quando necessário, ative os campos condicionais:
   - local da ocorrência
   - equipamento envolvido
   - descrição manual
   - destino hospitalar
5. Clique em **Gerar relatório**.
6. Revise o texto no quadro da direita.
7. Clique em **Copiar relatório**.

### 2. Checklist VTR

1. Clique em **Checklist VTR** no topo.
2. Escolha a categoria lateral.
3. Para cada item:
   - marque **V** se o item existe;
   - marque **X** se não há o item;
   - ajuste a quantidade disponível, se necessário.
4. Se precisar, clique em **Add observação** e escreva o comentário.
5. Abra a aba **Relatório** dentro do checklist.
6. Clique em **Gerar relatório** para montar o texto de faltantes.
7. Edite manualmente o texto, se desejar.
8. Copie ou envie para o WhatsApp pelo botão correspondente.

### 3. Checklist Almoxarifado

1. Clique em **Checklist Almoxarifado** no topo.
2. Use a mesma lógica do VTR para conferir os itens.
3. No botão **Add validade**, informe a validade mais próxima do item.
4. A data aceita:
   - digitação com máscara `dd/mm/aaaa`
   - seletor de data, quando disponível no navegador
5. Gere o relatório de faltantes e validades quando quiser.

### 4. Livro Digital

1. Abra a aba **Livro Digital** no topo.
2. Preencha os dados do turno e da equipe.
3. Registre a situação dos checklists, do bafômetro, das ocorrências e das alterações.
4. Use os botões de adicionar para registrar cada TPA, ocorrência ou alteração.
5. Clique em **Gerar relatório**, revise o texto e copie ou envie pelo WhatsApp.

#### Como alterar os campos do Livro Digital

Os campos, opções, seções e listas repetíveis ficam em `js/ui/digital-book-data.js`, organizados em `DIGITAL_BOOK_DATA`.

Os campos **Função** (`victimRole`) e **Empresa** (`victimCompany`) já estão configurados abaixo de **Nome da vítima** em `DIGITAL_BOOK_DATA.records.occurrences.fields`. Essa lista controla a ordem dos campos na tela e no relatório. Para adicionar outro dado à ocorrência, acrescente um objeto:

```js
{ name: "victimDepartment", label: "Setor", type: "text" },
```

Use um `name` único. Os tipos disponíveis são `text`, `number`, `select` e `textarea`; para `select`, informe também as `options`. Os campos das listas repetíveis aparecem automaticamente no relatório. Os campos normais de cada seção são definidos em `DIGITAL_BOOK_DATA.sections`; para que um campo normal apareça no relatório, configure também seu `reportLayout`.

## Regras importantes do relatório APH

- O relatório é montado localmente.
- O campo de descrição manual é opcional.
- Quando a vítima comparece à base, o texto usa esse contexto.
- Quando a equipe desloca até a ocorrência, o local entra no texto e no cabeçalho do relatório.
- A função do profissional define o rótulo do registro:
  - **Médico / Médica** -> `CRM`
  - **Enfermeiro / Enfermeira** -> `COREN`
- Os horários J seguem a lógica da linha do tempo e respeitam o fluxo do atendimento.

## Regras dos checklists

- Os itens são salvos por navegador/dispositivo.
- Cada checklist mantém seu próprio estado.
- O Livro Digital mantém seus dados e o último texto gerado separadamente do relatório APH.
- Os checklists VTR e Almoxarifado são limpos automaticamente às 6h30 e às 18h30, no horário de Brasília (`America/Sao_Paulo`). A limpeza é verificada ao abrir a aplicação e enquanto ela permanece aberta.
- Se a estrutura da lista mudar no código, o sistema valida a assinatura estrutural e evita reaproveitar estado antigo incompatível.
- O relatório dos checklists mostra apenas:
  - itens faltantes;
  - itens com observação;
  - no Almoxarifado, a validade mais próxima.

## Como rodar localmente

Como o projeto usa módulos JavaScript, abra a aplicação por um servidor local:

```bash
python3 -m http.server 8001
```

Depois acesse:

```text
http://localhost:8001/
```

## Estrutura do projeto

```text
.
├── index.html
├── style.css
├── app.js
├── img/
│   └── logo.svg
└── js/
    ├── local-report.js
    ├── report-utils.js
    ├── storage.js
    ├── validation.js
    └── ui/
        ├── buttons.js
        ├── checklist-data.js
        ├── checklist.js
        ├── date.js
        ├── fields.js
        ├── form.js
        ├── header.js
        ├── html.js
        ├── layout.js
        └── output.js
```

## Arquitetura

- `app.js` controla o estado geral, eventos e navegação entre as áreas.
- `js/local-report.js` monta o relatório APH em texto.
- `js/ui/layout.js` monta os painéis da aplicação.
- `js/ui/form.js` renderiza o formulário principal.
- `js/ui/checklist.js` renderiza os checklists e seus relatórios.
- `js/ui/checklist-data.js` concentra os itens, quantidades e regras dos checklists.
- `js/ui/digital-book-data.js` define os campos, opções e listas editáveis do Livro Digital.
- `js/ui/digital-book.js` renderiza os dados dessa configuração e formata o relatório.
- `js/ui/date.js` centraliza máscara e conversão de datas.
- `js/storage.js` salva e carrega dados do navegador.
- `js/report-utils.js` reúne funções auxiliares de formatação e regras.

## Observações de uso

- Se a aplicação ficar com dados antigos incompatíveis após mudanças na lista de itens, basta recarregar a página. A assinatura estrutural do checklist ajuda a evitar que itens “herdem” estados errados.
- Em celulares, os campos de data foram ajustados para serem mais fáceis de usar, inclusive com máscara manual.
- O relatório e os checklists podem ser editados manualmente antes da cópia final.

## Dependências

Não há dependências externas de runtime.

## Licença

Uso interno / projeto operacional.

## Estrutura do código (para quem for mexer)

Sem build e sem framework: o navegador carrega os módulos ES direto.
Um único web component (`<aph-report-generator>`, em `app.js`) guarda o
estado das 4 telas e desenha tudo dentro de um shadow DOM.

| Arquivo | O que é |
|---|---|
| `app.js` | Componente principal: estado, render, reset por turno |
| `js/app/report-events.js` | Eventos/lógica da aba Relatório APH |
| `js/app/checklist-events.js` | Eventos/lógica dos checklists VTR e Almoxarifado |
| `js/app/digital-book-events.js` | Eventos/lógica do Livro Digital |
| `js/app/shell-events.js` | Abas, tema claro/escuro, botões flutuantes |
| `js/report-state.js` | Estado inicial (padrões) do formulário do relatório |
| `js/local-report.js` | Monta o texto do relatório para o WhatsApp |
| `js/termos-tecnicos.js` | Dicionário comum → técnico (dor → algia) |
| `js/validation.js` | Regras de preenchimento, datas e linha do tempo J |
| `js/storage.js` | Rascunhos no aparelho + limpeza na virada de turno |
| `js/ui/` | Templates HTML de cada tela e o CSS (`styles.js`) |
| `testes/` | Cenários automáticos: `node testes/auditoria.mjs` |

Convenções:

- As funções de `js/app/*` recebem o componente como primeiro
  argumento (`app`) — não são métodos de classe.
- Os imports têm `?v=AAAAMMDD-N`: ao mudar um arquivo, suba a versão
  dele em quem importa e o `CACHE_NAME` do `sw.js`, senão o PWA
  instalado continua com a versão antiga em cache.
- Nome de campo do relatório é chave em 4 lugares: `report-state.js`,
  `ui/form.js`, `local-report.js` e `validation.js`.
- Cor nova só nas variáveis de tema em `js/ui/styles.js` (`:host` e
  `:host([data-theme="dark"])`), nunca fixa no meio do CSS.
