// Eventos e logica dos checklists (VTR e Almoxarifado compartilham o
// mesmo codigo; o "kind" diz qual dos dois). Os itens e perfis de cada
// checklist ficam em js/ui/checklist-data.js.
import { applyBrazilDateMask, toBrazilDateDisplay, toDateInputValue } from "../ui/date.js?v=20261231-1";
import {
  createInitialChecklistState,
  syncChecklistFromForm,
  buildChecklistSummary,
  buildMissingItemsReport,
  CHECKLIST_CATEGORIES,
  ALMOX_CHECKLIST_CATEGORIES,
  CHECKLIST_PROFILES
} from "../ui/checklist-data.js?v=20261231-1";
import { checklistTemplate } from "../ui/checklist.js?v=20261211-1";
import { copyText, observeViewportContent, updateViewportHeight } from "./shell-events.js?v=20261231-1";

export function bindChecklistEvents(app, kind) {
    const root = app.shadowRoot.querySelector(`[data-checklist-kind="${kind}"]`);
    if (!root) return;
    const form = root.querySelector(`[data-checklist-form="${kind}"]`);
    if (!form) return;
    const { profile } = getChecklistContext(app, kind);
    const addLabel = profile.detailButtonLabel || "Add observação";
    const removeLabel = `Remover ${String(profile.detailLabel || "observação").toLowerCase()}`;

    form.addEventListener("change", (event) => {
      const target = event.target;
      if (target.closest('[data-checklist-output]')) return;
      saveChecklistState(app, kind);
      renderChecklist(app, kind);
      setChecklistStatus(app, kind, "");
    });

    form.addEventListener("input", (event) => {
      const target = event.target;
      if (target.matches("[data-checklist-observation]")) {
        if (target.closest(".inventory-date-shell")) {
          const masked = applyBrazilDateMask(target.value);
          if (masked !== target.value) {
            target.value = masked;
          }
        }
        updateChecklistObservation(app, kind, target.name, target.value);
        const shell = target.closest(".inventory-date-shell");
        const picker = shell?.querySelector("[data-checklist-observation-picker]");
        if (picker) {
          picker.value = toDateInputValue(target.value);
        }
      }
    });

    root.querySelectorAll("[data-checklist-observation-picker]").forEach((picker) => {
      picker.addEventListener("change", (event) => {
        const shell = event.currentTarget.closest(".inventory-date-shell");
        const visible = shell?.querySelector("[data-checklist-observation]");
        if (!visible) return;
        const brValue = toBrazilDateDisplay(event.currentTarget.value);
        visible.value = brValue;
        updateChecklistObservation(app, kind, visible.name, brValue);
      });
    });

    root.querySelector("[data-checklist-output]")?.addEventListener("input", (event) => {
      setChecklistReport(app, kind, event.currentTarget.value);
    });

    root.querySelectorAll("[data-checklist-category-target]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const target = event.currentTarget.dataset.checklistCategoryTarget;
        // A aba Relatorio só abre com o checklist completo (todos os
        // itens com V ou X), igual ao botão Avançar: nada de relatório
        // gerado em branco pulando direto pela aba.
        if (target === "report") {
          saveChecklistState(app, kind);
          const issue = getChecklistValidationIssue(app, kind, { allCategories: true });
          if (issue) {
            setActiveChecklistCategory(app, kind, issue.categoryId);
            showChecklistValidationIssue(app, kind, issue);
            return;
          }
        }
        setActiveChecklistCategory(app, kind, target);
      });
    });

    // Botão "Avançar" no fim de cada categoria (navegação sequencial, igual
    // ao Checklist APH do SAMU): só muda de aba quando todos os itens da
    // categoria atual estão marcados com V (tem) ou X (não tem).
    root.querySelectorAll("[data-checklist-next]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const nextTarget = event.currentTarget.dataset.checklistNext;
        saveChecklistState(app, kind);
        const issue = getChecklistValidationIssue(app, kind);
        if (issue) {
          showChecklistValidationIssue(app, kind, issue);
          return;
        }
        setValidationNavigationVisible(app, false);
        setActiveChecklistCategory(app, kind, nextTarget);
        // Leva a vista de volta ao topo da próxima categoria: as abas são
        // fixas no topo, mas quem estava no fim da lista precisa voltar.
        requestAnimationFrame(() => {
          const tabs = app.shadowRoot.querySelector(
            `.panel--checklist[data-checklist-kind="${kind}"] .checklist-tabs`
          );
          tabs?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });
    });

    root.querySelectorAll("[data-checklist-observation-toggle]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const targetId = event.currentTarget.dataset.target;
        const field = root.querySelector(`#${CSS.escape(targetId)}`);
        const container = field?.closest(".inventory-observation-field");
        const addLabel = event.currentTarget.dataset.buttonLabel || profile.detailButtonLabel || "Add observação";
        const removeLabel = event.currentTarget.dataset.removeLabel || `Remover ${String(profile.detailLabel || "observação").toLowerCase()}`;
        if (!field || !container) return;
        const willShow = container.hidden;
        if (willShow) {
          container.hidden = false;
          event.currentTarget.textContent = removeLabel;
          event.currentTarget.setAttribute("aria-expanded", "true");
          field.focus();
          return;
        }

        field.value = "";
        container.hidden = true;
        event.currentTarget.textContent = addLabel;
        event.currentTarget.setAttribute("aria-expanded", "false");
        updateChecklistObservation(app, kind, field.name, "");
      });
    });

    root.querySelectorAll("[data-checklist-date-open]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const targetId = event.currentTarget.dataset.target;
        const picker = root.querySelector(`#${CSS.escape(targetId)}`);
        if (!picker) return;
        if (typeof picker.showPicker === "function") {
          picker.showPicker();
          return;
        }
        picker.click();
      });
    });

    root.querySelector("[data-checklist-build]")?.addEventListener("click", () => {
      saveChecklistState(app, kind);
      const issue = getChecklistValidationIssue(app, kind, { allCategories: true });
      if (issue) {
        setActiveChecklistCategory(app, kind, issue.categoryId);
        showChecklistValidationIssue(app, kind, issue);
        return;
      }
      const { state, profile } = getChecklistContext(app, kind);
      const report = buildMissingItemsReport(state, profile);
      const output = root.querySelector("[data-checklist-output]");
      if (output) output.value = report;
      setChecklistReport(app, kind, report);
      setValidationNavigationVisible(app, false);
      setChecklistStatus(app, kind, "Relatório atualizado.", "ok");
    });

    root.querySelector("[data-checklist-copy]")?.addEventListener("click", () => {
      const output = root.querySelector("[data-checklist-output]");
      copyText(app, output?.value || "", "Relatório do checklist copiado.", "Nenhum relatório para copiar.");
    });

    // Sem número no link: o WhatsApp abre e deixa escolher o contato na
    // hora, no próprio app. No PC abre o WhatsApp Web e pede a conversa.
    root.querySelector("[data-checklist-whatsapp]")?.addEventListener("click", () => {
      const { state, profile } = getChecklistContext(app, kind);
      const report = root.querySelector("[data-checklist-output]")?.value || buildChecklistSummary(state, profile);
      const url = `https://wa.me/?text=${encodeURIComponent(report)}`;
      window.open(url, "_blank");
    });

    root.querySelector("[data-checklist-reset]")?.addEventListener("click", () => {
      if (!window.confirm("Limpar todos os dados do checklist?")) return;
      if (kind === "almox") {
        app.almoxChecklistState = createInitialChecklistState(ALMOX_CHECKLIST_CATEGORIES);
        app.storage.clearAlmoxChecklist();
      } else {
        app.vtrChecklistState = createInitialChecklistState(CHECKLIST_CATEGORIES);
        app.storage.clearChecklist();
      }
      renderChecklist(app, kind);
      setValidationNavigationVisible(app, false);
      setChecklistStatus(app, kind, "Checklist limpo.", "ok");
    });
  }

export function setActiveChecklistCategory(app, kind, categoryId) {
    if (!categoryId) return;
    const { state } = getChecklistContext(app, kind);
    state.activeCategory = categoryId;
    saveChecklistState(app, kind);
    renderChecklist(app, kind);
  }

export function updateChecklistObservation(app, kind, fieldName, value) {
    const match = /^(?:extra_)?observation_(.+)$/.exec(String(fieldName || ""));
    if (!match) return;
    const itemId = match[1];
    const normalized = String(value || "").trim().replace(/\s+/g, " ");

    const { state, save } = getChecklistContext(app, kind);
    for (const category of state.categories || []) {
      const item = category.items.find((entry) => entry.id === itemId);
      if (!item) continue;
      if (String(fieldName || "").startsWith("extra_")) {
        item.extraObservation = normalized;
      } else {
        item.observation = normalized;
      }
      break;
    }

    save(state);
  }

export function setChecklistReport(app, kind, report) {
    const { state, save } = getChecklistContext(app, kind);
    state.report = report;
    save(state);
  }

  // Devolve o primeiro item sem marcação na categoria atual do checklist,
  // ou null quando todos estão marcados com V (tem) ou X (não tem).

  // Devolve o primeiro item sem marcação na categoria atual do checklist,
  // ou null quando todos estão marcados com V (tem) ou X (não tem).
export function getChecklistValidationIssue(app, kind, { allCategories = false } = {}) {
    const { state } = getChecklistContext(app, kind);
    const categories = allCategories
      ? (state.categories || [])
      : (state.categories || []).filter((entry) => entry.id === state.activeCategory);
    for (const category of categories) {
      for (const entry of category.items || []) {
        if (entry.status !== "has" && entry.status !== "missing") {
          return {
            categoryId: category.id,
            message: `Informe se o item "${entry.label}" está disponível ou não.`,
            selector: `[data-checklist-row="${CSS.escape(entry.id)}"] .inventory-radio--has input`
          };
        }
      }
    }
    return null;
  }

  // Mostra o erro, destaca o campo e rola até o item sem marcação.

  // Mostra o erro, destaca o campo e rola até o item sem marcação.
export function showChecklistValidationIssue(app, kind, issue) {
    const root = app.shadowRoot.querySelector(`.panel--checklist[data-checklist-kind="${kind}"]`);
    if (!root) return;
    const target = root.querySelector(issue.selector);
    if (!target) return;
    setChecklistStatus(app, kind, issue.message, "error");
    window.alert(issue.message);
    target.setAttribute("aria-invalid", "true");
    setValidationNavigationVisible(app, true);
    const scrollTarget = target.closest(".inventory-card") || target;
    scrollTarget.scrollIntoView({ behavior: "smooth", block: "center" });
    target.focus({ preventScroll: true });
  }

  // Exibe ou oculta o atalho para descer ao rodapé depois de uma falha
  // de validação (o botão ↓ no canto inferior esquerdo).

  // Exibe ou oculta o atalho para descer ao rodapé depois de uma falha
  // de validação (o botão ↓ no canto inferior esquerdo).
export function setValidationNavigationVisible(app, visible) {
    const shell = app.shadowRoot.querySelector("[data-shell]");
    if (!shell) return;
    if (visible) shell.dataset.validationNavigation = "true";
    else delete shell.dataset.validationNavigation;
  }

export function setChecklistStatus(app, kind, message, type = "") {
    const status = app.shadowRoot.querySelector(`.panel--checklist[data-checklist-kind="${kind}"] [data-checklist-status]`);
    if (!status) return;
    status.textContent = message;
    status.className = `status ${type}`.trim();
  }

export function getChecklistContext(app, kind) {
    if (kind === "almox") {
      return {
        kind,
        state: app.almoxChecklistState,
        save: (state) => {
          app.almoxChecklistState = state;
          app.storage.saveAlmoxChecklist(state);
        },
        profile: { ...CHECKLIST_PROFILES.almox, kind }
      };
    }
    return {
      kind,
      state: app.vtrChecklistState,
      save: (state) => {
        app.vtrChecklistState = state;
        app.storage.saveChecklist(state);
      },
      profile: { ...CHECKLIST_PROFILES.vtr, kind }
    };
  }

export function renderChecklist(app, kind) {
    const checklistRoot = app.shadowRoot.querySelector(`.panel--checklist[data-checklist-kind="${kind}"]`);
    if (!checklistRoot) return;
    const next = document.createElement("div");
    const { state, profile } = getChecklistContext(app, kind);
    next.innerHTML = checklistTemplate(state, profile);
    checklistRoot.replaceWith(next.firstElementChild);
    bindChecklistEvents(app, kind);
    observeViewportContent(app);
    updateViewportHeight(app);
  }

// Le o formulario do checklist e salva o rascunho no aparelho.
export function saveChecklistState(app, kind = "vtr") {
  const form = app.shadowRoot.querySelector(`[data-checklist-form="${kind}"]`);
  if (!form) return;
  if (kind === "almox") {
    app.almoxChecklistState = syncChecklistFromForm(app.almoxChecklistState, new FormData(form), ALMOX_CHECKLIST_CATEGORIES);
    app.storage.saveAlmoxChecklist(app.almoxChecklistState);
    return;
  }
  app.vtrChecklistState = syncChecklistFromForm(app.vtrChecklistState, new FormData(form), CHECKLIST_CATEGORIES);
  app.storage.saveChecklist(app.vtrChecklistState);
}
