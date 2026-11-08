import { escapeAttr, escapeHtml } from "./html.js?v=20260629-7";
import {
  dateField,
  inputField,
  radioField,
  selectField,
  textareaField
} from "./fields.js?v=20260701-16";

const DIGITAL_BOOK_DEFAULTS = {
  base: "Porto de Imbituba",
  shift: "",
  vtr: "Bravo 84"
};

export function createInitialDigitalBookState() {
  return normalizeDigitalBookState({
    ...DIGITAL_BOOK_DEFAULTS,
    date: getTodayDate(),
    odometer: "",
    driverRescuer: "",
    rescuer: "",
    teamObservation: "",
    checklistVtr: "",
    checklistAph: "",
    checklistAlmox: "",
    checklistObservation: "",
    breathalyzerStatus: "",
    tpaCount: "",
    breathalyzerRefusal: "",
    refusalTpas: [],
    breathalyzerPositive: "",
    positiveTpas: [],
    breathalyzerObservation: "",
    occurrenceStatus: "",
    occurrences: [],
    occurrenceObservation: "",
    changesStatus: "",
    changes: [],
    changesObservation: "",
    report: ""
  });
}

export function normalizeDigitalBookState(state = {}) {
  return {
    ...DIGITAL_BOOK_DEFAULTS,
    ...state,
    refusalTpas: normalizeRecords(state.refusalTpas, ["name", "role"]),
    positiveTpas: normalizeRecords(state.positiveTpas, ["name", "role"]),
    occurrences: normalizeRecords(state.occurrences, ["location", "type", "victimName", "transport", "summary"]),
    changes: normalizeRecords(state.changes, ["description"])
  };
}

export function digitalBookTemplate(state) {
  const formId = "digital-book-form";
  return `
    <section class="panel panel--digital-book">
      <div class="report-head">
        <div>
          <h2>Livro Digital</h2>
          <p>Preencha o registro do turno e gere o texto para compartilhar pelo WhatsApp.</p>
        </div>
      </div>
      <div class="grid">
        <form class="digital-book-form" autocomplete="on" data-digital-book-form="${formId}">
          <section class="section">
            <h2>1. Dados do turno</h2>
            <div class="fields">
              ${dateField(state, "Data", "date")}
              ${selectField(state, "Base", "base", ["Porto de Imbituba"])}
              ${selectField(state, "Turno", "shift", ["", "Diurno", "Noturno"])}
              ${selectField(state, "VTR", "vtr", ["Bravo 84"])}
              ${numberField(state, "Odômetro", "odometer")}
            </div>
          </section>

          <section class="section">
            <h2>2. Equipe</h2>
            <div class="fields">
              ${inputField(state, "Condutor Socorrista", "driverRescuer")}
              ${inputField(state, "Socorrista", "rescuer")}
            </div>
            ${observationField(state, "teamObservation", "Observação da equipe")}
          </section>

          <section class="section">
            <h2>3. Checklist</h2>
            ${radioGroup(state, "checklistVtr", "VTR", ["Enviado", "Não enviado"])}
            ${radioGroup(state, "checklistAph", "APH", ["Enviado", "Não enviado"])}
            ${radioGroup(state, "checklistAlmox", "Almoxarifado", ["Enviado", "Não enviado"])}
            ${observationField(state, "checklistObservation", "Observação do checklist")}
          </section>

          <section class="section">
            <h2>4. Bafômetro</h2>
            ${radioGroup(state, "breathalyzerStatus", "Bafômetro realizado?", ["Realizado", "Não Realizado"])}
            <div data-book-condition="breathalyzer" ${state.breathalyzerStatus === "Realizado" ? "" : "hidden"}>
              <div class="fields">
                ${numberField(state, "Número de TPAs", "tpaCount")}
              </div>
              ${radioGroup(state, "breathalyzerRefusal", "Houve recusa?", ["Sim", "Não"])}
              <div data-book-condition="refusal-tpas" ${state.breathalyzerRefusal === "Sim" ? "" : "hidden"}>
                ${renderTpaRecords(state.refusalTpas, "refusalTpas", "TPA da recusa")}
              </div>
              ${radioGroup(state, "breathalyzerPositive", "Teste positivo?", ["Sim", "Não"])}
              <div data-book-condition="positive-tpas" ${state.breathalyzerPositive === "Sim" ? "" : "hidden"}>
                ${renderTpaRecords(state.positiveTpas, "positiveTpas", "TPA do teste positivo")}
              </div>
            </div>
            ${observationField(state, "breathalyzerObservation", "Observação do bafômetro")}
          </section>

          <section class="section">
            <h2>5. Ocorrências</h2>
            ${radioGroup(state, "occurrenceStatus", "Houve ocorrência?", ["Sim", "Não"])}
            <div data-book-condition="occurrences" ${state.occurrenceStatus === "Sim" ? "" : "hidden"}>
              ${renderOccurrenceRecords(state.occurrences)}
              ${addRecordButton("occurrences", "Adicionar ocorrência")}
            </div>
            ${observationField(state, "occurrenceObservation", "Observação das ocorrências")}
          </section>

          <section class="section">
            <h2>6. Alterações</h2>
            ${radioGroup(state, "changesStatus", "Houve alterações?", ["Sim", "Não"])}
            <div data-book-condition="changes" ${state.changesStatus === "Sim" ? "" : "hidden"}>
              ${renderChangeRecords(state.changes)}
              ${addRecordButton("changes", "Adicionar alteração")}
            </div>
            ${observationField(state, "changesObservation", "Observação das alterações")}
          </section>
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
          <textarea class="report-editor" data-digital-book-output aria-label="Livro Digital gerado editável">${escapeHtml(state.report || "")}</textarea>
          <p class="status" data-digital-book-status role="status" aria-live="polite"></p>
        </aside>
      </div>
    </section>
  `;
}

export function buildDigitalBookReport(state) {
  const lines = [
    "*LIVRO DIGITAL*",
    formatFormalDate(state.date),
    "",
    `*Base:* ${formatValue(state.base)}`,
    `*Turno:* ${formatValue(state.shift)}`,
    `*VTR:* ${formatValue(state.vtr)}`,
    `*Odômetro:* ${formatValue(state.odometer)}`,
    "*Equipe:*",
    `- Condutor Socorrista: ${formatValue(state.driverRescuer)}`,
    `- Socorrista: ${formatValue(state.rescuer)}`
  ];
  appendObservation(lines, state.teamObservation);

  lines.push(
    "",
    "*Checklist:*",
    `- VTR: ${formatValue(state.checklistVtr)}`,
    `- APH: ${formatValue(state.checklistAph)}`,
    `- Almoxarifado: ${formatValue(state.checklistAlmox)}`
  );
  appendObservation(lines, state.checklistObservation);

  lines.push("", `*Bafômetro:* ${formatValue(state.breathalyzerStatus)}`);
  if (state.breathalyzerStatus === "Realizado") {
    lines.push(`- Número de TPAs: ${formatValue(state.tpaCount)}`);
    lines.push(`- Houve recusa?: ${formatValue(state.breathalyzerRefusal)}`);
    if (state.breathalyzerRefusal === "Sim") {
      appendTpaRecords(lines, state.refusalTpas);
    }
    lines.push(`- Teste positivo?: ${formatValue(state.breathalyzerPositive)}`);
    if (state.breathalyzerPositive === "Sim") {
      appendTpaRecords(lines, state.positiveTpas);
    }
  }
  appendObservation(lines, state.breathalyzerObservation);

  lines.push("", `*Ocorrência:* ${formatValue(state.occurrenceStatus)}`);
  if (state.occurrenceStatus === "Sim") {
    for (const [index, occurrence] of (state.occurrences || []).entries()) {
      lines.push(
        `- Ocorrência ${index + 1}:`,
        `  - Local: ${formatValue(occurrence.location)}`,
        `  - Tipo: ${formatValue(occurrence.type)}`,
        `  - Nome da vítima: ${formatValue(occurrence.victimName)}`,
        `  - Transporte: ${formatValue(occurrence.transport)}`,
        `  - Resumo: ${formatValue(occurrence.summary)}`
      );
    }
  }
  appendObservation(lines, state.occurrenceObservation);

  lines.push("", `*Alterações:* ${formatValue(state.changesStatus)}`);
  if (state.changesStatus === "Sim") {
    for (const [index, change] of (state.changes || []).entries()) {
      lines.push(`- Alteração ${index + 1}: ${formatValue(change.description)}`);
    }
  }
  appendObservation(lines, state.changesObservation);

  return lines.join("\n").trim();
}

function normalizeRecords(records, fields) {
  if (!Array.isArray(records)) return [];
  return records.map((record) => Object.fromEntries(fields.map((field) => [field, String(record?.[field] || "")])));
}

function getTodayDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function numberField(state, label, name) {
  return `
    <label>
      <span>${escapeHtml(label)}</span>
      <input type="number" min="0" step="1" name="${escapeAttr(name)}" value="${escapeAttr(state[name] || "")}">
    </label>
  `;
}

function radioGroup(state, name, label, options) {
  return `
    <fieldset class="digital-book-choice">
      <legend>${escapeHtml(label)}</legend>
      <div class="choice-group">
        ${options.map((option) => radioField(state, name, option, option)).join("")}
      </div>
    </fieldset>
  `;
}

function observationField(state, name, label) {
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
      >${hasValue ? `Remover ${escapeHtml(label.toLowerCase())}` : `Add observação`}</button>
      <div class="inventory-observation-field" data-book-observation-field="${escapeAttr(name)}" ${hasValue ? "" : "hidden"}>
        <label for="${escapeAttr(fieldId)}">${escapeHtml(label)}</label>
        <textarea id="${escapeAttr(fieldId)}" name="${escapeAttr(name)}" rows="2">${escapeHtml(state[name] || "")}</textarea>
      </div>
    </div>
  `;
}

function renderTpaRecords(records, listName, title) {
  return `
    <div class="digital-book-record-list">
      ${records.map((record, index) => `
        <fieldset class="digital-book-record" data-book-record="${escapeAttr(listName)}">
          <legend>${escapeHtml(title)} ${index + 1}</legend>
          <div class="fields">
            ${recordInput("name", "Nome do TPA", record.name)}
            ${recordInput("role", "Função do TPA", record.role)}
          </div>
          ${removeRecordButton("Remover TPA")}
        </fieldset>
      `).join("")}
      ${addRecordButton(listName, "Adicionar TPA")}
    </div>
  `;
}

function renderOccurrenceRecords(records) {
  return `
    <div class="digital-book-record-list">
      ${records.map((record, index) => `
        <fieldset class="digital-book-record" data-book-record="occurrences">
          <legend>Ocorrência ${index + 1}</legend>
          <div class="fields">
            ${recordInput("location", "Local", record.location)}
            ${recordSelect("type", "Tipo", ["Clínico", "Trauma"], record.type)}
            ${recordInput("victimName", "Nome da vítima", record.victimName)}
            ${recordSelect("transport", "Transporte", ["Sim", "Recusou"], record.transport)}
            ${recordInput("summary", "Resumo", record.summary)}
          </div>
          ${removeRecordButton("Remover ocorrência")}
        </fieldset>
      `).join("")}
    </div>
  `;
}

function renderChangeRecords(records) {
  return `
    <div class="digital-book-record-list">
      ${records.map((record, index) => `
        <fieldset class="digital-book-record" data-book-record="changes">
          <legend>Alteração ${index + 1}</legend>
          <div class="fields">
            ${recordTextarea("description", "Descrição", record.description)}
          </div>
          ${removeRecordButton("Remover alteração")}
        </fieldset>
      `).join("")}
    </div>
  `;
}

function recordInput(field, label, value) {
  return `
    <label>
      <span>${escapeHtml(label)}</span>
      <input type="text" data-book-record-field="${escapeAttr(field)}" value="${escapeAttr(value || "")}">
    </label>
  `;
}

function recordSelect(field, label, options, value) {
  return `
    <label>
      <span>${escapeHtml(label)}</span>
      <select data-book-record-field="${escapeAttr(field)}">
        <option value="">Selecione</option>
        ${options.map((option) => `<option value="${escapeAttr(option)}" ${value === option ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}
      </select>
    </label>
  `;
}

function recordTextarea(field, label, value) {
  return `
    <label class="span-2">
      <span>${escapeHtml(label)}</span>
      <textarea data-book-record-field="${escapeAttr(field)}">${escapeHtml(value || "")}</textarea>
    </label>
  `;
}

function addRecordButton(listName, label) {
  return `<button type="button" class="secondary digital-book-add" data-book-add="${escapeAttr(listName)}">${escapeHtml(label)}</button>`;
}

function removeRecordButton(label) {
  return `<button type="button" class="ghost digital-book-remove" data-book-remove>${escapeHtml(label)}</button>`;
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

function appendObservation(lines, observation) {
  if (String(observation || "").trim()) {
    lines.push(`- Observação: ${String(observation).trim()}`);
  }
}

function appendTpaRecords(lines, records) {
  if (!records?.length) {
    lines.push("- TPA: Não informado");
    return;
  }
  for (const [index, record] of records.entries()) {
    lines.push(`  - TPA ${index + 1}: ${formatValue(record.name)}; Função: ${formatValue(record.role)}`);
  }
}
