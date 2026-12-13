import { viewButtonsTemplate } from "./buttons.js?v=20261108-1";

// Botão de tema fora do menu: pequeno, no canto superior direito do
// header (posição absoluta no CSS). Lua no tema claro, sol no escuro —
// a troca do ícone é feita no CSS conforme o data-theme do host.
export function headerTemplate(activeView = "report") {
  return `
    <header class="topbar">
      <img class="brand-logo" src="img/logo.svg" alt="Anjos da Vida">
      <div>
        <h1>Gerador de Relatórios APH</h1>
        <p class="subtitle">Atendimento pré-hospitalar em área portuária</p>
      </div>
      <div class="header-controls">
        ${viewButtonsTemplate(activeView)}
      </div>
      <button
        type="button"
        class="theme-toggle"
        data-theme-toggle
        aria-label="Ativar tema escuro"
        title="Ativar tema escuro"
      >
        <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
        <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
      </button>
    </header>
  `;
}
