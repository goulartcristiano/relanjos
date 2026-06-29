import { copyButtonTemplate } from "./buttons.js?v=20260629-4";
import { escapeHtml } from "./html.js?v=20260629-4";

export function outputTemplate(state) {
  const modeLabel = state.reportMode === "ai" ? "Com IA" : "Template local";
  return `
    <aside class="output">
      <div class="output-head">
        <div class="output-title">
          <h2>Relatório gerado</h2>
          <span class="mode-badge ${state.reportMode === "ai" ? "ai" : ""}" data-report-mode ${state.reportMode ? "" : "hidden"}>${modeLabel}</span>
        </div>
        ${copyButtonTemplate()}
      </div>
      <textarea class="report-editor" data-output aria-label="Relatório gerado editável">${escapeHtml(state.report || "")}</textarea>
      <p class="status" data-status role="status" aria-live="polite"></p>
    </aside>
  `;
}
