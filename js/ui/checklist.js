import { escapeAttr, escapeHtml } from "./html.js?v=20260629-7";

export function checklistTemplate(state) {
  const categories = state.categories || [];
  const activeCategory = state.activeCategory || categories[0]?.id || "";
  const activeIndex = activeCategory === "report"
    ? categories.length
    : Math.max(0, categories.findIndex((category) => category.id === activeCategory));
  const totalPanels = categories.length + 1;

  return `
    <section class="panel panel--checklist">
      <div class="checklist-shell">
        <div class="checklist-head">
          <div>
            <h2>Checklist APH</h2>
            <p>Confira os itens por categoria e gere o relatório de faltantes.</p>
          </div>
        </div>

        <form class="checklist-form" autocomplete="off" data-checklist-form>
          <nav class="checklist-tabs" aria-label="Categorias do checklist">
            ${renderCategoryTabs(categories, activeCategory)}
            ${renderReportTab(activeCategory)}
          </nav>

          <div class="checklist-stage">
            <div class="checklist-category-viewport">
              <div
                class="checklist-category-panels"
                data-checklist-category-panels
                style="--checklist-count: ${totalPanels || 1}; --checklist-index: ${activeIndex};"
              >
                ${categories.map((category) => renderCategoryPanel(category)).join("")}
                ${renderReportPanel(state)}
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  `;
}

function renderCategoryTabs(categories, activeCategory) {
  return categories.map((category) => `
    <button
      type="button"
      class="checklist-tab ${category.id === activeCategory ? "active" : ""}"
      data-checklist-category-target="${escapeAttr(category.id)}"
      aria-pressed="${category.id === activeCategory}"
    >
      <span>${escapeHtml(category.label)}</span>
    </button>
  `).join("");
}

function renderReportTab(activeCategory) {
  return `
    <button
      type="button"
      class="checklist-tab ${activeCategory === "report" ? "active" : ""}"
      data-checklist-category-target="report"
      aria-pressed="${activeCategory === "report"}"
    >
      <span>Relatorio</span>
    </button>
  `;
}

function renderCategoryPanel(category) {
  return `
    <section class="checklist-category-panel" data-checklist-category="${escapeAttr(category.id)}" aria-label="${escapeAttr(category.label)}">
      <div class="checklist-category-head">
        <h3>${escapeHtml(category.label)}</h3>
      </div>
      <div class="inventory-grid">
        ${category.items.map((entry) => renderItemCard(entry)).join("")}
      </div>
    </section>
  `;
}

function renderReportPanel(state) {
  return `
    <section class="checklist-category-panel checklist-report-panel" data-checklist-category="report" aria-label="Relatório do checklist">
      <div class="checklist-category-head">
        <h3>Relatorio</h3>
        <p class="checklist-subtitle">Edite o texto antes de copiar ou enviar para o WhatsApp.</p>
      </div>
      <textarea class="report-editor" data-checklist-output aria-label="Relatório de itens faltantes editável">${escapeHtml(state.report || "")}</textarea>
      <div class="report-actions">
        <button type="button" class="secondary" data-checklist-build>Gerar relatório</button>
        <button type="button" class="secondary" data-checklist-copy>Copiar relatório</button>
        <button type="button" class="secondary" data-checklist-whatsapp>Enviar itens faltantes</button>
        <button type="button" class="ghost" data-checklist-reset>Limpar checklist</button>
      </div>
      <p class="status" data-checklist-status role="status" aria-live="polite"></p>
    </section>
  `;
}

function renderItemCard(entry) {
  const found = toNumber(entry.found);
  const missing = Math.max(entry.expected - found, 0);
  const hasChecked = entry.status === "has";
  const missingChecked = entry.status === "missing";
  const currentValue = entry.status === "missing" ? "0" : (entry.found || String(entry.expected));
  const observation = entry.observation || "";
  const observationId = `observation_${entry.id}`;
  const observationHidden = !observation;
  const hasSymbol = hasChecked ? "V" : "";
  const missingSymbol = missingChecked ? "X" : "";
  const hasStyle = hasChecked ? 'style="color:#18f000;"' : "";
  const missingStyle = missingChecked ? 'style="color:#ff1d1d;"' : "";
  const titleText = entry.unitLabel === "bar"
    ? `${entry.label} - ${entry.expectedText}`
    : `${entry.expectedText} ${entry.label}`;

  return `
    <article class="inventory-card" data-checklist-row="${escapeAttr(entry.id)}">
      <div class="inventory-card-top">
        <div class="inventory-item">${escapeHtml(titleText)}</div>
      </div>

      <div class="inventory-legend">
        <span>ok</span>
        <span>nao tem</span>
        <span>qtd disponivel</span>
      </div>

      <div class="inventory-controls">
        <label class="inventory-radio inventory-radio--has">
          <input type="radio" name="status_${escapeAttr(entry.id)}" value="has" ${hasChecked ? "checked" : ""} aria-label="${escapeAttr(entry.label)} tem">
          <span class="${hasChecked ? "is-active" : ""}" ${hasStyle}>${hasSymbol}</span>
        </label>
        <label class="inventory-radio inventory-radio--missing">
          <input type="radio" name="status_${escapeAttr(entry.id)}" value="missing" ${missingChecked ? "checked" : ""} aria-label="${escapeAttr(entry.label)} não tem">
          <span class="${missingChecked ? "is-active" : ""}" ${missingStyle}>${missingSymbol}</span>
        </label>
        <label class="inventory-count">
          <input
            type="number"
            min="0"
            inputmode="numeric"
            name="found_${escapeAttr(entry.id)}"
            value="${escapeAttr(currentValue)}"
            ${missingChecked ? "readonly" : ""}
            aria-label="Quantidade encontrada de ${escapeAttr(entry.label)}"
          >
        </label>
      </div>

      <div class="inventory-missing" data-missing-for="${escapeAttr(entry.id)}">${missing > 0 ? padQty(missing) : "00"}</div>

      <div class="inventory-observation-wrap">
        <button
          type="button"
          class="inventory-observation-toggle"
          data-checklist-observation-toggle
          data-target="${escapeAttr(observationId)}"
          aria-expanded="${!observationHidden}"
        >
          ${observationHidden ? "Add observação" : "Remover observação"}
        </button>
        <div class="inventory-observation-field" ${observationHidden ? "hidden" : ""}>
          <label class="inventory-observation-label" for="${escapeAttr(observationId)}">Observação</label>
          <textarea
            id="${escapeAttr(observationId)}"
            name="observation_${escapeAttr(entry.id)}"
            class="inventory-observation"
            data-checklist-observation
            rows="2"
            placeholder="Digite a observação"
          >${escapeHtml(observation)}</textarea>
        </div>
      </div>
    </article>
  `;
}

function toNumber(value) {
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0;
}

function padQty(value) {
  return String(value).padStart(2, "0");
}
