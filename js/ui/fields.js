import { escapeAttr, escapeHtml } from "./html.js?v=20260629-3";

export function inputField(state, label, name, type = "text", extraClass = "") {
  return `
    <label class="${extraClass}">
      <span>${label}</span>
      <input type="${type}" name="${name}" value="${escapeAttr(state[name] || "")}">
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
