// Template HTML de um checklist (abas de categoria, itens com V/X,
// observacoes e aba Relatorio). Serve para VTR e Almoxarifado: quem
// muda e o perfil (js/ui/checklist-data.js). Eventos em
// js/app/checklist-events.js.
import { escapeAttr, escapeHtml } from "./html.js?v=20260629-7";
import { toBrazilDateDisplay, toDateInputValue } from "./date.js?v=20260701-1";

export function checklistTemplate(state, profile = {}) {
  const categories = state.categories || [];
  const activeCategory = state.activeCategory || categories[0]?.id || "";
  const activeIndex = activeCategory === "report"
    ? categories.length
    : Math.max(0, categories.findIndex((category) => category.id === activeCategory));
  const totalPanels = categories.length + 1;
  const title = profile.panelTitle || profile.title || "Checklist";
  const subtitle = profile.subtitle || "";
  const detailLabel = profile.detailLabel || "Observação";
  const detailButtonLabel = profile.detailButtonLabel || "Add observação";

  return `
    <section class="panel panel--checklist" data-checklist-kind="${escapeAttr(profile.kind || "")}">
      <div class="checklist-shell">
        <div class="checklist-head">
          <div>
            <h2>${escapeHtml(title)}</h2>
            <p>${escapeHtml(subtitle)}</p>
          </div>
        </div>

        <form class="checklist-form" autocomplete="off" data-checklist-form="${escapeAttr(profile.kind || "")}">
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
                ${categories.map((category, categoryIndex) => renderCategoryPanel(category, { kind: profile.kind, detailLabel, detailButtonLabel, detailInputType: profile.detailInputType, sequentialNavigation: profile.sequentialNavigation }, categoryIndex, categories)).join("")}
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

function renderCategoryPanel(category, profile = {}, categoryIndex = 0, categories = []) {
  const nextCategory = categories[categoryIndex + 1];
  const nextTarget = nextCategory?.id || "report";
  const nextLabel = nextCategory?.label || "relatório";

  return `
    <section class="checklist-category-panel" data-checklist-category="${escapeAttr(category.id)}" aria-label="${escapeAttr(category.label)}">
      <div class="checklist-category-head">
        <h3>${escapeHtml(category.label)}</h3>
      </div>
      <div class="inventory-grid">
        ${category.items.map((entry) => renderItemCard(entry, profile)).join("")}
      </div>
      ${profile.sequentialNavigation
        ? `<div class="checklist-next-wrap">
            <button type="button" class="secondary checklist-next-button" data-checklist-next="${escapeAttr(nextTarget)}" aria-label="Avançar para ${escapeAttr(nextLabel)}">Avançar</button>
          </div>`
        : ""}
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

function renderItemCard(entry, profile = {}) {
  const found = toNumber(entry.found);
  const missing = Math.max(entry.expected - found, 0);
  const hasChecked = entry.status === "has";
  const missingChecked = entry.status === "missing";
  const currentValue = entry.status === "missing" ? "0" : (entry.found || String(entry.expected));
  const observation = entry.observation || "";
  const extraObservation = entry.extraObservation || "";
  const observationId = `observation_${entry.id}`;
  const extraObservationId = `extra_observation_${entry.id}`;
  const observationHidden = !observation;
  const extraObservationHidden = !extraObservation;
  // V e X sempre visiveis (cinza quando nao marcado, colorido quando
  // marcado): sem isso a pessoa nao sabe qual botao e qual.
  const hasSymbol = `<svg class="vx-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 13.5 L9 19 L20.5 4.5" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const missingSymbol = `<svg class="vx-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 4.5 Q12 12 19 19.5 M19 4.5 Q12 12 5 19.5" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>`;
  const titleText = entry.unitLabel === "bar"
    ? `${entry.label} - ${entry.expectedText}`
    : `${entry.expectedText} ${entry.label}`;
  const detailButtonLabel = profile.detailButtonLabel || "Add observação";
  const detailLabel = profile.detailLabel || "Observação";
  const detailInputType = profile.detailInputType || "textarea";
  const detailValue = detailInputType === "date" ? toBrazilDateDisplay(observation) : observation;
  const pickerValue = detailInputType === "date" ? toDateInputValue(observation) : "";
  const pickerId = `${observationId}_picker`;
  const isAlmox = profile.kind === "almox";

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
          <span class="${hasChecked ? "is-active" : ""}">${hasSymbol}</span>
        </label>
        <label class="inventory-radio inventory-radio--missing">
          <input type="radio" name="status_${escapeAttr(entry.id)}" value="missing" ${missingChecked ? "checked" : ""} aria-label="${escapeAttr(entry.label)} não tem">
          <span class="${missingChecked ? "is-active" : ""}">${missingSymbol}</span>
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
          data-button-label="${escapeAttr(detailButtonLabel)}"
          data-remove-label="${escapeAttr(`Remover ${detailLabel.toLowerCase()}`)}"
          aria-expanded="${!observationHidden}"
        >
          ${observationHidden ? detailButtonLabel : `Remover ${detailLabel.toLowerCase()}`}
        </button>
        <div class="inventory-observation-field" ${observationHidden ? "hidden" : ""}>
          <label class="inventory-observation-label" for="${escapeAttr(observationId)}">${escapeHtml(detailLabel)}</label>
          ${
            detailInputType === "date"
              ? `<div class="inventory-date-shell">
                  <input
                    id="${escapeAttr(observationId)}"
                    name="observation_${escapeAttr(entry.id)}"
                    class="inventory-observation inventory-observation--date"
                    data-checklist-observation
                    type="text"
                    inputmode="numeric"
                    autocomplete="off"
                    placeholder="dd/mm/aaaa"
                    value="${escapeAttr(detailValue)}"
                    aria-label="${escapeAttr(detailLabel)}"
                  >
                  <button
                    type="button"
                    class="inventory-date-button"
                    data-checklist-date-open
                    data-target="${escapeAttr(pickerId)}"
                    aria-label="Abrir calendário"
                  >📅</button>
                  <input
                    id="${escapeAttr(pickerId)}"
                    class="inventory-observation-native"
                    data-checklist-observation-picker
                    type="date"
                    value="${escapeAttr(pickerValue)}"
                    tabindex="-1"
                    aria-hidden="true"
                  >
                </div>`
              : `<textarea
                  id="${escapeAttr(observationId)}"
                  name="observation_${escapeAttr(entry.id)}"
                  class="inventory-observation"
                  data-checklist-observation
                  rows="2"
                  placeholder="Digite ${escapeAttr(detailLabel.toLowerCase())}"
                >${escapeHtml(observation)}</textarea>`
          }
        </div>
        ${isAlmox ? `
          <button
            type="button"
            class="inventory-observation-toggle"
            data-checklist-observation-toggle
            data-target="${escapeAttr(extraObservationId)}"
            data-button-label="Add observação"
            data-remove-label="Remover observação"
            aria-expanded="${!extraObservationHidden}"
          >
            ${extraObservationHidden ? "Add observação" : "Remover observação"}
          </button>
          <div class="inventory-observation-field" ${extraObservationHidden ? "hidden" : ""}>
            <label class="inventory-observation-label" for="${escapeAttr(extraObservationId)}">Observação</label>
            <textarea
              id="${escapeAttr(extraObservationId)}"
              name="extra_observation_${escapeAttr(entry.id)}"
              class="inventory-observation"
              data-checklist-observation
              rows="2"
              placeholder="Digite observação"
            >${escapeHtml(extraObservation)}</textarea>
          </div>
        ` : ""}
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
