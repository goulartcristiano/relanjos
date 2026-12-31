import { escapeHtml } from "./html.js?v=20260629-7";

export function outputTemplate(state) {
  return `
    <aside class="output">
      <div class="output-head">
        <div class="output-title">
          <h2>Relatório gerado</h2>
        </div>
      </div>
      <div class="report-actions report-output-actions">
        <button type="button" data-generate>Gerar relatório</button>
        <button type="button" class="secondary" data-copy>Copiar relatório</button>
        <button type="button" class="secondary" data-whatsapp>Enviar por WhatsApp</button>
        <button type="button" class="ghost" data-clear>Limpar formulário</button>
      </div>
      <textarea class="report-editor" data-output aria-label="Relatório gerado editável">${escapeHtml(state.report || "")}</textarea>
      <p class="status" data-status role="status" aria-live="polite"></p>
    </aside>
  `;
}
