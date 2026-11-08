import { formTemplate } from "./form.js?v=20260701-16";
import { headerTemplate } from "./header.js?v=20261108-1";
import { outputTemplate } from "./output.js?v=20260629-7";
import { checklistTemplate } from "./checklist.js?v=20260701-15";
import { digitalBookTemplate } from "./digital-book.js?v=20261108-2";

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
          ${checklistTemplate(vtrChecklistState, { kind: "vtr", title: "Checklist VTR", subtitle: "Confira os itens por categoria e gere o relatório de faltantes.", detailLabel: "Observação", detailButtonLabel: "Add observação", detailInputType: "textarea" })}
          ${checklistTemplate(almoxChecklistState, { kind: "almox", title: "Checklist Almoxarifado", subtitle: "Confira os itens e registre a validade mais próxima.", detailLabel: "Validade mais próxima", detailButtonLabel: "Add validade", detailInputType: "date" })}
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
    </main>
  `;
}
