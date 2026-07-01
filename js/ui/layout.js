import { formTemplate } from "./form.js?v=20260629-7";
import { headerTemplate } from "./header.js?v=20260629-7";
import { outputTemplate } from "./output.js?v=20260629-7";
import { checklistTemplate } from "./checklist.js?v=20260701-8";

export function layoutTemplate(reportState, checklistState, activeView = "report") {
  return `
    <main class="shell" data-shell data-active-view="${activeView}">
      ${headerTemplate(activeView)}
      <div class="viewport" data-viewport data-active-view="${activeView}">
        <div class="panels">
          <section class="panel panel--report">
            <div class="grid">
              ${formTemplate(reportState)}
              ${outputTemplate(reportState)}
            </div>
          </section>
          ${checklistTemplate(checklistState)}
        </div>
      </div>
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
