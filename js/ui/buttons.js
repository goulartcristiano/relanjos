export function viewButtonsTemplate(activeView = "report") {
  return `
    <div class="top-actions">
      <button
        type="button"
        class="secondary view-button ${activeView === "report" ? "active" : ""}"
        data-view-target="report"
        aria-pressed="${activeView === "report"}"
      >
        Relatório
      </button>
      <button
        type="button"
        class="secondary view-button ${activeView === "checklist" ? "active" : ""}"
        data-view-target="checklist"
        aria-pressed="${activeView === "checklist"}"
      >
        Checklist VTR
      </button>
    </div>
  `;
}

export function formButtonsTemplate() {
  return `
    <div class="actions">
      <button type="submit" data-generate>Gerar relatório</button>
      ${copyButtonTemplate()}
      <button class="ghost" type="button" data-clear>Limpar formulário</button>
    </div>
  `;
}

export function copyButtonTemplate() {
  return '<button class="secondary" type="button" data-copy>Copiar relatório</button>';
}
