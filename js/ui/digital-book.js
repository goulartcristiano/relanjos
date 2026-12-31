// Template e texto da aba "Livro Digital" (registro do turno).
// Os campos e listas ficam em digital-book-data.js; os eventos
// (cliques, salvar, gerar) em js/app/digital-book-events.js.
import { DIGITAL_BOOK_DATA, DIGITAL_BOOK_FIELD_NAMES } from "./digital-book-data.js?v=20261108-3";
import { escapeAttr, escapeHtml } from "./html.js?v=20260629-7";
import {
  dateField,
  inputField,
  radioField,
  selectField,
  textareaField
} from "./fields.js?v=20261231-1";

export function createInitialDigitalBookState() {
  const state = { ...DIGITAL_BOOK_DATA.defaults, report: "" };
  for (const name of DIGITAL_BOOK_FIELD_NAMES) {
    if (!(name in state)) state[name] = "";
  }
  for (const listName of Object.keys(DIGITAL_BOOK_DATA.records)) {
    state[listName] = [];
  }
  state.date = getTodayDate();
  return normalizeDigitalBookState(state);
}

export function normalizeDigitalBookState(state = {}) {
  const normalized = { ...createScalarDefaults(), ...state };
  for (const [listName, definition] of Object.entries(DIGITAL_BOOK_DATA.records)) {
    const records = Array.isArray(state[listName]) ? state[listName] : [];
    normalized[listName] = records.map((record) => Object.fromEntries(
      definition.fields.map(({ name }) => [name, String(record?.[name] || "")])
    ));
  }
  return normalized;
}

export function digitalBookTemplate(state) {
  return `
    <section class="panel panel--digital-book">
      <div class="report-head">
        <div>
          <h2>Livro Digital</h2>
          <p>Preencha o registro do turno e gere o texto para compartilhar pelo WhatsApp.</p>
        </div>
      </div>
      <div class="grid">
        <form class="digital-book-form" autocomplete="on" data-digital-book-form="digital-book-form">
          ${DIGITAL_BOOK_DATA.sections.map((section) => renderSection(section, state)).join("")}
          <div class="actions">
            <button type="button" data-digital-book-generate>Gerar relatório</button>
            <button class="secondary" type="button" data-digital-book-copy>Copiar relatório</button>
            <button class="secondary" type="button" data-digital-book-whatsapp>Enviar para WhatsApp</button>
          </div>
        </form>

        <aside class="output">
          <div class="output-head">
            <div class="output-title">
              <h2>Livro Digital gerado</h2>
            </div>
          </div>
          <div class="report-actions report-output-actions">
            <button type="button" data-digital-book-generate>Gerar relatório</button>
            <button type="button" class="secondary" data-digital-book-copy>Copiar relatório</button>
            <button type="button" class="secondary" data-digital-book-whatsapp>Enviar para WhatsApp</button>
          </div>
          <textarea class="report-editor" data-digital-book-output aria-label="Livro Digital gerado editável">${escapeHtml(state.report || "")}</textarea>
          <p class="status" data-digital-book-status role="status" aria-live="polite"></p>
        </aside>
      </div>
    </section>
  `;
}

export function buildDigitalBookReport(state) {
  const sections = ["*LIVRO DIGITAL*"];

  for (const section of DIGITAL_BOOK_DATA.sections) {
    if (section.reportType === "occurrences") {
      const records = state.occurrences || [];
      if (state.occurrenceStatus !== "Sim" || !records.length) {
        const lines = ["*Não houve ocorrencias nesse plantão*"];
        if (String(state.occurrenceObservation || "").trim()) {
          lines.push(`- Observação das ocorrências: ${String(state.occurrenceObservation).trim()}`);
        }
        sections.push(lines.join("\n"));
      } else {
        const lines = ["*Ocorrencias:*"];
        for (const [index, record] of records.entries()) {
          lines.push(`- Ocorrencia ${String(index + 1).padStart(2, "0")}: ${formatOccurrence(record)}`);
        }
        if (String(state.occurrenceObservation || "").trim()) {
          lines.push(`- Observação das ocorrências: ${String(state.occurrenceObservation).trim()}`);
        }
        sections.push(lines.join("\n"));
      }
      continue;
    }

    if (section.reportType === "changes" && state.changesStatus !== "Sim") {
      const lines = ["*Sem mais alterações*"];
      if (String(state.changesObservation || "").trim()) {
        lines.push(`- Observação das alterações: ${String(state.changesObservation).trim()}`);
      }
      sections.push(lines.join("\n"));
      continue;
    }

    const lines = [];
    if (section.reportHeading) {
      lines.push(`*${section.reportHeading}:*`);
    }

    for (const field of section.fields) {
      appendReportField(lines, field, state[field.name]);
    }
    appendReportItems(lines, section.content || [], state);

    if (section.observation && String(state[section.observation.name] || "").trim()) {
      lines.push(`- ${section.observation.label}: ${String(state[section.observation.name]).trim()}`);
    }
    if (lines.length) sections.push(lines.join("\n"));
  }

  return sections.join("\n\n").trim();
}

function createScalarDefaults() {
  const defaults = { ...DIGITAL_BOOK_DATA.defaults, report: "" };
  for (const name of DIGITAL_BOOK_FIELD_NAMES) {
    if (!(name in defaults)) defaults[name] = "";
  }
  return defaults;
}

function renderSection(section, state) {
  return `
    <section class="section">
      <h2>${escapeHtml(section.title)}</h2>
      <div class="fields">
        ${section.fields.map((field) => renderField(field, state)).join("")}
      </div>
      ${renderContent(section.content || [], state)}
      ${section.observation ? renderObservation(section.observation, state) : ""}
    </section>
  `;
}

function renderContent(items, state) {
  return items.map((item) => {
    if (item.type === "field") {
      return `<div class="fields">${renderField(item.field, state)}</div>`;
    }
    if (item.type === "condition") {
      return `
        <div data-book-condition-field="${escapeAttr(item.field)}" data-book-condition-value="${escapeAttr(item.value)}" ${state[item.field] === item.value ? "" : "hidden"}>
          ${renderContent(item.items, state)}
        </div>
      `;
    }
    if (item.type === "records") {
      return renderRecords(item.list, state);
    }
    return "";
  }).join("");
}

function renderField(field, state) {
  if (field.type === "date") return dateField(state, field.label, field.name);
  if (field.type === "number") return numberField(state, field);
  if (field.type === "select") return selectField(state, field.label, field.name, ["", ...field.options]);
  if (field.type === "textarea") return textareaField(state, field.label, field.name, "span-2");
  if (field.type === "radio") return radioGroup(state, field);
  return inputField(state, field.label, field.name);
}

function renderRecords(listName, state) {
  const definition = DIGITAL_BOOK_DATA.records[listName];
  if (!definition) return "";
  const records = state[listName] || [];

  return `
    <div class="digital-book-record-list">
      ${records.map((record, index) => `
        <fieldset class="digital-book-record" data-book-record="${escapeAttr(listName)}">
          <legend>${escapeHtml(definition.title)} ${index + 1}</legend>
          <div class="fields">
            ${definition.fields.map((field) => renderRecordField(field, record[field.name])).join("")}
          </div>
          <button type="button" class="ghost digital-book-remove" data-book-remove>Remover ${escapeHtml(definition.title.toLowerCase())}</button>
        </fieldset>
      `).join("")}
      <button type="button" class="secondary digital-book-add" data-book-add="${escapeAttr(listName)}">${escapeHtml(definition.addLabel)}</button>
    </div>
  `;
}

function renderRecordField(field, value) {
  const attrs = `data-book-record-field="${escapeAttr(field.name)}"`;
  if (field.type === "select") {
    return `
      <label>
        <span>${escapeHtml(field.label)}</span>
        <select ${attrs}>
          <option value="">Selecione</option>
          ${field.options.map((option) => `<option value="${escapeAttr(option)}" ${value === option ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}
        </select>
      </label>
    `;
  }
  if (field.type === "textarea") {
    return `
      <label class="span-2">
        <span>${escapeHtml(field.label)}</span>
        <textarea ${attrs}>${escapeHtml(value || "")}</textarea>
      </label>
    `;
  }
  return `
    <label>
      <span>${escapeHtml(field.label)}</span>
      <input type="${field.type === "number" ? "number" : "text"}" ${attrs} value="${escapeAttr(value || "")}">
    </label>
  `;
}

function numberField(state, field) {
  return `
    <label>
      <span>${escapeHtml(field.label)}</span>
      <input type="number" min="0" step="1" name="${escapeAttr(field.name)}" value="${escapeAttr(state[field.name] || "")}">
    </label>
  `;
}

function radioGroup(state, field) {
  return `
    <fieldset class="digital-book-choice">
      <legend>${escapeHtml(field.label)}</legend>
      <div class="choice-group">
        ${field.options.map((option) => radioField(state, field.name, option, option)).join("")}
      </div>
    </fieldset>
  `;
}

function renderObservation(observation, state) {
  const { name, label } = observation;
  const fieldId = `digital-book-${name}`;
  const hasValue = Boolean(state[name]);
  return `
    <div class="digital-book-observation">
      <button
        type="button"
        class="inventory-observation-toggle"
        data-book-observation-toggle="${escapeAttr(name)}"
        aria-controls="${escapeAttr(fieldId)}"
        aria-expanded="${hasValue}"
      >${hasValue ? `Remover ${escapeHtml(label.toLowerCase())}` : "Add observação"}</button>
      <div class="inventory-observation-field" data-book-observation-field="${escapeAttr(name)}" ${hasValue ? "" : "hidden"}>
        <label for="${escapeAttr(fieldId)}">${escapeHtml(label)}</label>
        <textarea id="${escapeAttr(fieldId)}" name="${escapeAttr(name)}" rows="2">${escapeHtml(state[name] || "")}</textarea>
      </div>
    </div>
  `;
}

function appendReportField(lines, field, value) {
  if (!field.reportLayout) return;
  const label = field.reportLabel || field.label;
  if (field.reportLayout === "date") {
    lines.push(formatFormalDate(value));
  } else if (field.reportLayout === "bold") {
    lines.push(`*${label}:* ${formatValue(value)}`);
  } else if (field.reportLayout === "inline") {
    lines.push(`*${label}:* ${formatValue(value)}`);
  } else {
    lines.push(`- ${label}: ${formatReportValue(field, value)}`);
  }
}

function appendReportItems(lines, items, state) {
  for (const item of items) {
    if (item.type === "field") {
      appendReportField(lines, item.field, state[item.field.name]);
    } else if (item.type === "condition" && state[item.field] === item.value) {
      appendReportItems(lines, item.items, state);
    } else if (item.type === "records") {
      appendRecordReport(lines, item.list, state[item.list] || []);
    }
  }
}

function appendRecordReport(lines, listName, records) {
  const definition = DIGITAL_BOOK_DATA.records[listName];
  if (!definition) return;
  if (!records.length) {
    lines.push(`- ${definition.reportTitle}: Não informado`);
    return;
  }
  for (const [index, record] of records.entries()) {
    lines.push(`- ${definition.reportTitle} ${index + 1}:`);
    for (const field of definition.fields) {
      lines.push(`  - ${field.label}: ${formatReportValue(field, record[field.name])}`);
    }
  }
}

function formatOccurrence(record) {
  const type = formatValue(record.type);
  const transport = {
    Sim: "Após APH foi transportada ao HSC",
    "Não": "Após APH, não precisou ser transportada.",
    Recusou: "Após APH vitima assinou o termo de recusa."
  }[record.transport] || "Após APH, transporte não informado.";
  return `Vitima de ${type}. ${transport}`;
}

function formatReportValue(field, value) {
  const text = String(value || "").trim();
  return field.reportValues?.[text] || formatValue(value);
}

function formatValue(value) {
  return String(value || "").trim() || "Não informado";
}

function formatFormalDate(value) {
  const text = String(value || "").trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const brazilian = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  const parts = iso
    ? { year: Number(iso[1]), month: Number(iso[2]), day: Number(iso[3]) }
    : brazilian
      ? { year: Number(brazilian[3]), month: Number(brazilian[2]), day: Number(brazilian[1]) }
      : null;
  if (!parts) return "Imbituba, Data não informada";

  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  if (date.getUTCFullYear() !== parts.year || date.getUTCMonth() !== parts.month - 1 || date.getUTCDate() !== parts.day) {
    return "Imbituba, Data não informada";
  }
  const formatted = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC"
  }).format(date);
  return `Imbituba, ${formatted}`;
}

function getTodayDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
