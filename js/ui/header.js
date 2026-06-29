import { apiButtonsTemplate } from "./buttons.js?v=20260629-7";

export function headerTemplate() {
  return `
    <header class="topbar">
      <img class="brand-logo" src="img/logo.svg" alt="Anjos da Vida">
      <div>
        <h1>Gerador de Relatórios APH</h1>
        <p class="subtitle">Atendimento pré-hospitalar em área portuária</p>
      </div>
      ${apiButtonsTemplate()}
    </header>

    <section class="instructions" aria-label="Instruções de uso" data-api-help hidden>
      <h2>Como usar</h2>
      <ol>
        <li>A chave da Groq é opcional. Sem ela, o relatório é montado pelo template local.</li>
        <li>Para usar IA, abra a Groq, crie uma chave e informe-a em Configurar API.</li>
        <li>Preencha o atendimento e clique em Gerar relatório.</li>
      </ol>
      <a class="button" href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">Abrir criação de API na Groq</a>
    </section>
  `;
}
