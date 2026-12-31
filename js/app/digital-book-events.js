// Eventos e logica da aba "Livro Digital" (registro do turno).
// Os campos e o texto gerado ficam em js/ui/digital-book*.js.
import { applyBrazilDateMask, toBrazilDateDisplay, toDateInputValue } from "../ui/date.js?v=20261231-1";
import {
  buildDigitalBookReport,
  digitalBookTemplate,
  normalizeDigitalBookState
} from "../ui/digital-book.js?v=20261108-4";
import { DIGITAL_BOOK_DATA, DIGITAL_BOOK_FIELD_NAMES } from "../ui/digital-book-data.js?v=20261108-3";
import { copyText, observeViewportContent, updateViewportHeight } from "./shell-events.js?v=20261231-1";

export function bindDigitalBookEvents(app) {
    const form = app.shadowRoot.querySelector("[data-digital-book-form]");
    if (!form) return;

    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("input", (event) => {
      const target = event.target;
      if (target.matches("[data-date-visible]")) {
        const masked = applyBrazilDateMask(target.value);
        if (masked !== target.value) target.value = masked;
        const picker = target.closest(".date-shell")?.querySelector("[data-date-picker]");
        if (picker) picker.value = toDateInputValue(target.value);
      }
      saveDigitalBookState(app);
      updateDigitalBookConditionalFields(app);
    });
    form.addEventListener("change", (event) => {
      const target = event.target;
      if (target.matches("[data-date-picker]")) {
        const visible = target.closest(".date-shell")?.querySelector("[data-date-visible]");
        if (visible) visible.value = toBrazilDateDisplay(target.value);
      }
      saveDigitalBookState(app);
      updateDigitalBookConditionalFields(app);
    });
    form.addEventListener("click", (event) => {
      const target = event.target.closest("button");
      if (!target) return;

      if (target.matches("[data-date-open]")) {
        const pickerId = target.dataset.target;
        const picker = form.querySelector(`#${CSS.escape(pickerId)}`);
        if (!picker) return;
        if (typeof picker.showPicker === "function") picker.showPicker();
        else picker.click();
        return;
      }

      const listName = target.dataset.bookAdd;
      if (listName) {
        saveDigitalBookState(app);
        addDigitalBookRecord(app, listName);
        return;
      }

      if (target.hasAttribute("data-book-remove")) {
        const record = target.closest("[data-book-record]");
        const list = record?.dataset.bookRecord;
        if (!record || !list) return;
        saveDigitalBookState(app);
        const index = [...form.querySelectorAll(`[data-book-record="${list}"]`)].indexOf(record);
        if (index < 0) return;
        app.digitalBookState[list].splice(index, 1);
        renderDigitalBook(app);
        return;
      }

      const observationName = target.dataset.bookObservationToggle;
      if (observationName) {
        const container = form.querySelector(`[data-book-observation-field="${CSS.escape(observationName)}"]`);
        const field = container?.querySelector("textarea");
        if (!container || !field) return;
        container.hidden = !container.hidden;
        if (!container.hidden) {
          target.textContent = "Remover observação";
          target.setAttribute("aria-expanded", "true");
          field.focus();
        } else {
          field.value = "";
          target.textContent = "Add observação";
          target.setAttribute("aria-expanded", "false");
        }
        saveDigitalBookState(app);
      }
    });

    app.shadowRoot.querySelector("[data-digital-book-output]")?.addEventListener("input", (event) => {
      app.digitalBookState.report = event.currentTarget.value;
      app.storage.saveDigitalBook(app.digitalBookState);
    });
    app.shadowRoot.querySelectorAll("[data-digital-book-generate]").forEach((button) => {
      button.addEventListener("click", () => generateDigitalBookReport(app));
    });
    app.shadowRoot.querySelectorAll("[data-digital-book-copy]").forEach((button) => {
      const output = app.shadowRoot.querySelector("[data-digital-book-output]");
      button.addEventListener("click", () => copyText(app, 
          output?.value || "",
          "Livro Digital copiado.",
          "Nenhum relatório para copiar.",
          "[data-digital-book-status]"
        ));
    });
    // Sem número no link: o WhatsApp abre e deixa escolher o contato na
    // hora, no próprio app. No PC abre o WhatsApp Web e pede a conversa.
    app.shadowRoot.querySelectorAll("[data-digital-book-whatsapp]").forEach((button) => {
      button.addEventListener("click", () => {
      const output = app.shadowRoot.querySelector("[data-digital-book-output]");
      const report = output?.value || buildDigitalBookReport(app.digitalBookState);
      const url = `https://wa.me/?text=${encodeURIComponent(report)}`;
      window.open(url, "_blank");
      });
    });
    updateDigitalBookConditionalFields(app);
  }

export function saveDigitalBookState(app) {
    const form = app.shadowRoot.querySelector("[data-digital-book-form]");
    if (!form) return;

    const formData = new FormData(form);
    const state = { ...app.digitalBookState };
    for (const field of DIGITAL_BOOK_FIELD_NAMES) {
      state[field] = formData.get(field) || "";
    }

    for (const [listName, definition] of Object.entries(DIGITAL_BOOK_DATA.records)) {
      state[listName] = [...form.querySelectorAll(`[data-book-record="${listName}"]`)].map((record) => {
        const values = {};
        for (const { name } of definition.fields) {
          values[name] = record.querySelector(`[data-book-record-field="${CSS.escape(name)}"]`)?.value || "";
        }
        return values;
      });
    }

    app.digitalBookState = normalizeDigitalBookState(state);
    app.storage.saveDigitalBook(app.digitalBookState);
  }

export function updateDigitalBookConditionalFields(app) {
    const form = app.shadowRoot.querySelector("[data-digital-book-form]");
    if (!form) return;
    form.querySelectorAll("[data-book-condition-field]").forEach((container) => {
      const field = container.dataset.bookConditionField;
      const checked = form.querySelector(`[name="${CSS.escape(field)}"]:checked`);
      const value = checked?.value ?? form.querySelector(`[name="${CSS.escape(field)}"]`)?.value ?? "";
      container.hidden = value !== container.dataset.bookConditionValue;
    });
    updateViewportHeight(app);
  }

export function addDigitalBookRecord(app, listName) {
    const definition = DIGITAL_BOOK_DATA.records[listName];
    if (!definition || !Array.isArray(app.digitalBookState[listName])) return;
    const record = Object.fromEntries(definition.fields.map(({ name }) => [name, ""]));
    app.digitalBookState[listName].push(record);
    app.storage.saveDigitalBook(app.digitalBookState);
    renderDigitalBook(app);
    const records = app.shadowRoot.querySelectorAll(`[data-book-record="${listName}"]`);
    records[records.length - 1]?.querySelector("[data-book-record-field]")?.focus();
    observeViewportContent(app);
    updateViewportHeight(app);
  }

export function generateDigitalBookReport(app) {
    saveDigitalBookState(app);
    const report = buildDigitalBookReport(app.digitalBookState);
    const output = app.shadowRoot.querySelector("[data-digital-book-output]");
    if (output) output.value = report;
    app.digitalBookState.report = report;
    app.storage.saveDigitalBook(app.digitalBookState);
    setDigitalBookStatus(app, "Livro Digital gerado.", "ok");
  }

export function renderDigitalBook(app) {
    const panel = app.shadowRoot.querySelector(".panel--digital-book");
    if (!panel) return;
    const next = document.createElement("div");
    next.innerHTML = digitalBookTemplate(app.digitalBookState);
    panel.replaceWith(next.firstElementChild);
    bindDigitalBookEvents(app);
    observeViewportContent(app);
    updateViewportHeight(app);
  }

export function setDigitalBookStatus(app, message, type = "") {
    const status = app.shadowRoot.querySelector("[data-digital-book-status]");
    if (!status) return;
    status.textContent = message;
    status.className = `status ${type}`.trim();
  }
