// Esqueleto da aplicacao: cabecalho com as abas, as 4 telas lado a
// lado (a ativa aparece via transform no CSS) e os botoes flutuantes
// de subir/descer.
import { formTemplate } from "./form.js?v=20261231-4";
import { headerTemplate } from "./header.js?v=20261213-2";
import { outputTemplate } from "./output.js?v=20261231-1";
import { checklistTemplate } from "./checklist.js?v=20261211-1";
import { CHECKLIST_PROFILES } from "./checklist-data.js?v=20261231-1";
import { digitalBookTemplate } from "./digital-book.js?v=20261108-3";

export function layoutTemplate(reportState, vtrChecklistState, almoxChecklistState, digitalBookState, activeView = "report") {
  return `
    <main class="shell" data-shell data-active-view="${activeView}">
      ${headerTemplate(activeView)}
      <div class="viewport" data-viewport data-active-view="${activeView}">
        <div class="panels">
          <section class="panel panel--report">
            <div class="report-head">
              <div>
                <h2>Relatório APH</h2>
                <p>Preencha os dados abaixo e gere o relatório para o Grupo Informações - Porto de Imbituba</p>
              </div>
            </div>
            <div class="grid">
              ${formTemplate(reportState)}
              ${outputTemplate(reportState)}
            </div>
          </section>
          ${digitalBookTemplate(digitalBookState)}
          ${checklistTemplate(vtrChecklistState, { ...CHECKLIST_PROFILES.vtr, kind: "vtr" })}
          ${checklistTemplate(almoxChecklistState, { ...CHECKLIST_PROFILES.almox, kind: "almox" })}
        </div>
      </div>
      <footer class="app-footer">
        <a href="https://link.mercadopago.com.br/cristianogoulart" target="_blank" rel="noopener noreferrer">
          <img src="img/buymeacoffee.jpg" alt="Gostou? Pague um café e me ajude a manter o projeto ativo! ☕" />
        </a>
      </footer>
      <button
        type="button"
        class="checklist-top-fab"
        data-checklist-top
        aria-label="Voltar ao topo"
        title="Voltar ao topo"
      >↑</button>
      <button
        type="button"
        class="checklist-bottom-fab"
        data-checklist-bottom
        aria-label="Ir para o rodapé"
        title="Ir para o rodapé"
      >↓</button>
    </main>
  `;
}
