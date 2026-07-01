import { escapeAttr, escapeHtml } from "./html.js?v=20260629-7";

export function inputField(state, label, name, type = "text", extraClass = "") {
  return `
    <label class="${extraClass}">
      <span>${label}</span>
      <input type="${type}" name="${name}" value="${escapeAttr(state[name] || "")}">
    </label>
  `;
}

export function dateField(state, label, name, extraClass = "") {
  const textValue = toBrazilDateDisplay(state[name] || "");
  const pickerValue = toDateInputValue(state[name] || "");
  const pickerId = `${name}_picker`;
  return `
    <label class="${extraClass}">
      <span>${label}</span>
      <div class="date-shell">
        <input
          type="text"
          name="${name}"
          value="${escapeAttr(textValue)}"
          inputmode="numeric"
          autocomplete="off"
          placeholder="dd/mm/aaaa"
          data-date-visible
          data-target="${escapeAttr(pickerId)}"
        >
        <button type="button" class="date-button" data-date-open data-target="${escapeAttr(pickerId)}" aria-label="Abrir calendário">📅</button>
        <input
          id="${escapeAttr(pickerId)}"
          class="date-native"
          type="date"
          value="${escapeAttr(pickerValue)}"
          data-date-picker
          tabindex="-1"
          aria-hidden="true"
        >
      </div>
    </label>
  `;
}

export function textareaField(state, label, name, extraClass = "") {
  return `
    <label class="${extraClass}">
      <span>${label}</span>
      <textarea name="${name}">${escapeHtml(state[name] || "")}</textarea>
    </label>
  `;
}

export function selectField(state, label, name, options) {
  return `
    <label>
      <span>${label}</span>
      <select name="${name}">
        ${options.map((option) => `<option value="${escapeAttr(option)}" ${state[name] === option ? "selected" : ""}>${option || "Selecione"}</option>`).join("")}
      </select>
    </label>
  `;
}

export function radioField(state, name, value, label) {
  return `
    <label class="choice">
      <input type="radio" name="${name}" value="${value}" ${state[name] === value ? "checked" : ""}>
      <span>${label}</span>
    </label>
  `;
}

export function checkboxField(state, label) {
  return `
    <label class="choice">
      <input type="checkbox" name="actions" value="${escapeAttr(label)}" ${state.actions.includes(label) ? "checked" : ""}>
      <span>${label}</span>
    </label>
  `;
}

function toDateInputValue(value) {
  const text = String(value || "").trim();
  if (!text) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const parts = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (parts) return `${parts[3]}-${parts[2]}-${parts[1]}`;
  return "";
}

function toBrazilDateDisplay(value) {
  const text = String(value || "").trim();
  if (!text) return "";

  const parts = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (parts) return `${parts[3]}/${parts[2]}/${parts[1]}`;
  return text;
}
