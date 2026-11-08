import { viewButtonsTemplate } from "./buttons.js?v=20261108-1";

export function headerTemplate(activeView = "report") {
  return `
    <header class="topbar">
      <img class="brand-logo" src="img/logo.svg" alt="Anjos da Vida">
      <div>
        <h1>Gerador de Relatórios APH</h1>
        <p class="subtitle">Atendimento pré-hospitalar em área portuária</p>
      </div>
      ${viewButtonsTemplate(activeView)}
    </header>
  `;
}
