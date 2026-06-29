# Gerador de Relatórios APH

Aplicação web para geração de relatórios técnicos de Atendimento Pré-Hospitalar (APH), pensada para equipes de socorro que atuam em área portuária.

O usuário preenche dados simples do atendimento e a aplicação usa a API da Groq para transformar as informações em um relatório técnico, formatado para WhatsApp, editável e pronto para copiar.

## Recursos

- Formulário completo de ocorrência APH
- Geração de relatório pelo template local, mesmo sem chave de API
- Geração de relatório técnico com IA quando a Groq estiver configurada
- Relatório final editável antes da cópia
- Botão para copiar o relatório formatado
- Salvamento automático no navegador com `localStorage`
- Restauração automática dos dados ao reabrir a página
- Campos condicionais conforme contexto, destino e equipamento envolvido
- Validação de campos essenciais antes da geração
- Validação da ordem cronológica dos horários J, incluindo ocorrências que atravessam a meia-noite
- Identificação visual do modo usado: IA ou template local
- Link e instruções para criação de chave gratuita na Groq
- Interface responsiva em HTML, CSS e JavaScript puro

## Tecnologias

- HTML5
- CSS3
- JavaScript Vanilla
- Web Components
- API da Groq via `fetch`

## Como Usar

1. Abra a aplicação no navegador.
2. Preencha os dados do atendimento.
3. Clique em **Gerar relatório** para usar o template local.
4. Para usar IA, clique em **Criar API Groq grátis**, crie uma chave e informe-a em **Configurar API**.
5. Revise ou edite o texto gerado, se necessário.
6. Clique em **Copiar relatório**.

## Rodando Localmente

Como o projeto usa módulos JavaScript, execute-o por um servidor local:

```bash
python3 -m http.server 8001
```

Depois acesse:

```text
http://localhost:8001/
```

## Segurança

Este projeto permite configurar a chave da Groq no navegador e salvá-la em `localStorage`.

Para uso em produção, a chave da API não deve ficar no frontend. O ideal é proteger a chave em um backend e fazer o navegador chamar apenas uma rota segura da sua aplicação.

## Estrutura

```text
.
├── index.html
├── style.css
├── app.js
├── js/
│   ├── groq.js
│   ├── local-report.js
│   ├── report-utils.js
│   ├── storage.js
│   ├── validation.js
│   └── ui/
│       ├── buttons.js
│       ├── fields.js
│       ├── form.js
│       ├── header.js
│       ├── html.js
│       ├── layout.js
│       └── output.js
└── img/
    └── logo.svg
```

## Observação

O relatório gerado pela IA deve ser revisado pelo socorrista antes do envio ou arquivamento.
