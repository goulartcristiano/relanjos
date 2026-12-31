export function viewButtonsTemplate(activeView = "report") {
  return `
    <div class="top-actions">
      <button
        type="button"
        class="secondary view-button ${activeView === "report" ? "active" : ""}"
        data-view-target="report"
        aria-pressed="${activeView === "report"}"
      >
        Relatório APH
      </button>
      <button
        type="button"
        class="secondary view-button ${activeView === "vtr" ? "active" : ""}"
        data-view-target="vtr"
        aria-pressed="${activeView === "vtr"}"
      >
        Checklist VTR
      </button>
      <button
        type="button"
        class="secondary view-button ${activeView === "almox" ? "active" : ""}"
        data-view-target="almox"
        aria-pressed="${activeView === "almox"}"
      >
        Checklist Almoxarifado
      </button>
      <button
        type="button"
        class="secondary view-button ${activeView === "book" ? "active" : ""}"
        data-view-target="book"
        aria-pressed="${activeView === "book"}"
      >
        Livro Digital
      </button>
    </div>
  `;
}

export function copyButtonTemplate() {
  return '<button class="secondary" type="button" data-copy>Copiar relatório</button>';
}

export function whatsappButtonTemplate() {
  return '<button class="secondary" type="button" data-whatsapp>Enviar por WhatsApp</button>';
}

export function formButtonsTemplate() {
  return `
    <div class="actions report-form-actions">
      <button type="submit" data-generate>Gerar relatório</button>
      ${copyButtonTemplate()}
      ${whatsappButtonTemplate()}
      <button class="ghost" type="button" data-clear>Limpar formulário</button>
    </div>
  `;
}
