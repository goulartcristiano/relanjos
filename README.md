# Gerador de Relatórios APH

Aplicação web para geração de relatórios técnicos de Atendimento Pré-Hospitalar (APH), pensada para equipes de socorro que atuam em área portuária.

O usuário preenche dados simples do atendimento e a aplicação usa a API da Groq para transformar as informações em um relatório técnico, formatado para WhatsApp, editável e pronto para copiar.

## Recursos

- Formulário completo de ocorrência APH
- Geração de relatório técnico com IA
- Relatório final editável antes da cópia
- Botão para copiar o relatório formatado
- Salvamento automático no navegador com `localStorage`
- Restauração automática dos dados ao reabrir a página
- Campos condicionais conforme contexto, destino e equipamento envolvido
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
2. Clique em **Criar API Groq grátis** para ver as instruções e acessar a página de criação de chave.
3. Clique em **Configurar API** e cole sua chave da Groq.
4. Preencha os dados do atendimento.
5. Clique em **Gerar relatório**.
6. Revise ou edite o texto gerado, se necessário.
7. Clique em **Copiar relatório**.

## Rodando Localmente

Como o projeto usa apenas arquivos estáticos, você pode abrir o `index.html` diretamente no navegador.

Também é possível iniciar um servidor local:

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
└── img/
    └── logo.svg
```

## Observação

O relatório gerado pela IA deve ser revisado pelo socorrista antes do envio ou arquivamento.
