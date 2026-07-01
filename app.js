import { buildLocalReport } from "./js/local-report.js?v=20260629-7";
import { getRegistryLabel, ensureConformeRelatoPrefix } from "./js/report-utils.js?v=20260629-7";
import { AphStorage } from "./js/storage.js?v=20260701-1";
import { validateReportData } from "./js/validation.js?v=20260629-7";
import { layoutTemplate } from "./js/ui/layout.js?v=20260629-7";

class AphReportGenerator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.storage = new AphStorage();
    this.state = this.getInitialState();
  }

  connectedCallback() {
    this.loadState();
    this.render();
    this.bindEvents();
    this.updateConditionalFields();
  }

  getInitialState() {
    return {
      occurrenceType: "Trauma",
      otherOccurrenceType: "",
      date: "",
      dispatchTime: "",
      location: "",
      equipmentInvolved: "Não",
      equipment: "",
      startMode: "base",
      arrivalSceneTime: "",
      victimName: "",
      sex: "Masculino",
      age: "",
      birthDate: "",
      role: "",
      victimCompany: "",
      manualDescription: "Não",
      simpleDescription: "",
      victimSituation: "",
      otherVictimSituation: "",
      generalState: "",
      chiefComplaint: "",
      injuries: "",
      clinicalNotes: "",
      continuousMeds: "",
      history: "",
      bp: "",
      hr: "",
      rr: "",
      spo2: "",
      hgt: "",
      glasgow: "",
      actions: [],
      otherActions: "",
      destination: "hospital",
      hospital: "",
      receiverName: "",
      receiverRole: "Médico",
      receiverRegistry: "",
      hospitalDepartureTime: "",
      hospitalArrivalTime: "",
      otherDestination: "",
      finishTime: "",
      baseArrivalTime: "",
      driverRescuer: "",
      rescuer: "",
      report: ""
    };
  }

  loadState() {
    this.state = this.storage.loadForm(this.getInitialState());
  }

  saveState() {
    const data = this.collectFormData();
    this.state = { ...this.state, ...data };
    this.storage.saveForm(this.state);
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          --ink: #0b2742;
          --muted: #51677c;
          --line: #d8e3ee;
          --soft: #f5f9fd;
          --soft-2: #eef6fc;
          --brand: #0d5e9c;
          --brand-2: #1780c2;
          --danger: #b3261e;
          --ok: #0f7a55;
          --white: #ffffff;
          --shadow: 0 12px 36px rgba(8, 42, 72, 0.08);
        }

        *,
        *::before,
        *::after {
          box-sizing: border-box;
        }

        .shell {
          width: min(1180px, calc(100% - 28px));
          margin: 0 auto;
          padding: 28px 0 36px;
        }

        .topbar {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr);
          gap: 14px;
          align-items: center;
          margin-bottom: 14px;
        }

        .brand-logo {
          display: block;
          width: clamp(86px, 12vw, 132px);
          height: auto;
        }

        h1 {
          margin: 0;
          color: var(--ink);
          font-size: clamp(1.55rem, 2.8vw, 2.45rem);
          line-height: 1.05;
          letter-spacing: 0;
        }

        .subtitle {
          margin: 8px 0 0;
          color: var(--muted);
          font-size: 1rem;
        }

        .grid {
          display: grid;
          grid-template-columns: minmax(0, 1.06fr) minmax(330px, 0.72fr);
          gap: 18px;
          align-items: start;
        }

        form,
        .output {
          background: var(--soft);
          border: 1px solid var(--line);
          border-radius: 8px;
          box-shadow: var(--shadow);
        }

        form {
          padding: 18px;
        }

        .section {
          padding: 18px 0;
          border-top: 1px solid var(--line);
        }

        .section:first-child {
          padding-top: 0;
          border-top: 0;
        }

        h2 {
          margin: 0 0 14px;
          font-size: 1.04rem;
          line-height: 1.25;
          color: var(--ink);
        }

        .fields {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
          gap: 12px;
        }

        .fields > * {
          min-width: 0;
        }

        label {
          display: grid;
          gap: 6px;
          min-width: 0;
          color: var(--ink);
          font-weight: 700;
          font-size: 0.92rem;
        }

        input,
        select,
        textarea {
          width: 100%;
          max-width: 100%;
          min-width: 0;
          border: 1px solid #c7d7e7;
          border-radius: 8px;
          background: var(--white);
          color: var(--ink);
          min-height: 46px;
          padding: 10px 12px;
          outline: none;
        }

        textarea {
          min-height: 118px;
          resize: vertical;
          line-height: 1.45;
        }

        input:focus,
        select:focus,
        textarea:focus {
          border-color: var(--brand-2);
          box-shadow: 0 0 0 3px rgba(23, 128, 194, 0.16);
        }

        [aria-invalid="true"] {
          border-color: var(--danger);
          box-shadow: 0 0 0 3px rgba(179, 38, 30, 0.12);
        }

        .span-2 {
          grid-column: 1 / -1;
        }

        .choice-group {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 10px;
        }

        .check-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
        }

        .choice {
          display: flex;
          align-items: center;
          gap: 10px;
          min-height: 48px;
          padding: 10px 12px;
          border: 1px solid #c7d7e7;
          border-radius: 8px;
          background: var(--white);
          font-weight: 700;
          color: var(--ink);
        }

        .choice input {
          width: 18px;
          min-height: 18px;
          height: 18px;
          accent-color: var(--brand);
        }

        .actions {
          position: sticky;
          bottom: 0;
          z-index: 2;
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 8px -18px -18px;
          padding: 14px 18px;
          background: rgba(245, 249, 253, 0.96);
          border-top: 1px solid var(--line);
          backdrop-filter: blur(8px);
        }

        button {
          border: 0;
          border-radius: 8px;
          min-height: 46px;
          padding: 10px 16px;
          font-weight: 800;
          color: var(--white);
          background: var(--brand);
          cursor: pointer;
        }

        button:hover {
          background: #094e83;
        }

        button.secondary {
          color: var(--brand);
          background: #dceffc;
        }

        button.secondary:hover {
          background: #c9e5f8;
        }

        button.ghost {
          color: var(--danger);
          background: #fdebea;
        }

        button.ghost:hover {
          background: #fbd4d1;
        }

        button:disabled {
          cursor: wait;
          opacity: 0.7;
        }

        .output {
          position: sticky;
          top: 18px;
          padding: 18px;
        }

        .output-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }

        .output-title {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          min-width: 0;
        }

        .output h2 {
          margin: 0;
        }

        .output-head button {
          flex: 0 0 auto;
          min-height: 40px;
          padding: 8px 12px;
        }

        .status {
          min-height: 20px;
          margin: 10px 0 0;
          color: var(--muted);
          font-weight: 700;
          font-size: 0.9rem;
        }

        .status.error {
          color: var(--danger);
        }

        .status.ok {
          color: var(--ok);
        }

        .report-editor {
          min-height: 520px;
          max-height: 72vh;
          overflow: auto;
          margin: 0;
          padding: 14px;
          border: 1px solid var(--line);
          border-radius: 8px;
          background: var(--white);
          color: var(--ink);
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          line-height: 1.48;
          font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
          font-size: 0.91rem;
          resize: vertical;
        }

        [hidden] {
          display: none !important;
        }

        @media (max-width: 960px) {
          .grid,
          .fields,
          .choice-group,
          .check-grid {
            grid-template-columns: 1fr;
          }

          .output {
            position: static;
          }

          .report-editor {
            min-height: 340px;
            max-height: none;
          }
        }

        @media (max-width: 560px) {
          .shell {
            width: min(100% - 18px, 1180px);
            padding-top: 16px;
          }

          .topbar {
            grid-template-columns: auto minmax(0, 1fr);
            gap: 10px;
            align-items: center;
          }

          .brand-logo {
            width: 72px;
          }

          h1 {
            font-size: 1.2rem;
            line-height: 1.08;
          }

          .subtitle {
            margin-top: 4px;
            font-size: 0.88rem;
          }

          form,
          .output {
            padding: 14px;
          }

          .actions {
            margin: 8px -14px -14px;
            padding: 12px 14px;
          }

          button {
            width: 100%;
          }

          .output-head {
            align-items: stretch;
            flex-direction: column;
          }
        }
      </style>

      ${layoutTemplate(this.state)}
    `;
  }

  bindEvents() {
    const form = this.shadowRoot.querySelector("form");
    if (!form) return;

    form.addEventListener("input", (event) => {
      event.target.removeAttribute("aria-invalid");
      this.saveState();
      this.updateConditionalFields();
    });

    form.addEventListener("change", () => {
      this.saveState();
      this.updateConditionalFields();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.generateReport();
    });

    this.shadowRoot.querySelectorAll("[data-copy]").forEach((button) => {
      button.addEventListener("click", () => this.copyReport());
    });

    this.shadowRoot.querySelectorAll('textarea[name="simpleDescription"]').forEach((field) => {
      field.addEventListener("input", (event) => {
        if (this.collectFormData().manualDescription !== "Sim") return;
        this.ensureDescriptionPrefix(event.target);
      });
    });

    this.shadowRoot.querySelector("[data-output]")?.addEventListener("input", () => {
      this.state.report = this.getReportText();
      this.storage.saveForm(this.collectFormData());
    });

    this.shadowRoot.querySelector("[data-clear]")?.addEventListener("click", () => this.clearForm());
  }

  collectFormData() {
    const form = this.shadowRoot.querySelector("form");
    const formData = new FormData(form);
    const data = this.getInitialState();
    for (const key of Object.keys(data)) {
      if (key !== "actions" && key !== "report") data[key] = formData.get(key) || "";
    }
    data.actions = formData.getAll("actions");
    data.report = this.getReportText();
    return data;
  }

  updateConditionalFields() {
    const data = this.collectFormData();
    this.toggle("[data-other-occurrence]", data.occurrenceType === "Outros");
    this.toggle("[data-scene-fields]", data.startMode === "scene");
    this.toggle("[data-equipment-fields]", data.equipmentInvolved === "Sim");
    this.toggle("[data-manual-description-fields]", data.manualDescription === "Sim");
    this.toggle("[data-other-victim-situation]", data.victimSituation === "Outros");
    this.toggle("[data-other-actions]", data.actions.includes("Outro"));
    this.toggle("[data-hospital-fields]", data.destination === "hospital");
    this.toggle("[data-other-destination]", data.destination === "other");
    if (data.manualDescription === "Sim") {
      const field = this.shadowRoot.querySelector('textarea[name="simpleDescription"]');
      if (field && field.value.trim()) this.ensureDescriptionPrefix(field);
    }
    const registryLabel = this.shadowRoot.querySelector("[data-registry-label]");
    if (registryLabel) registryLabel.textContent = getRegistryLabel(data.receiverRole);
  }

  ensureDescriptionPrefix(field) {
    const current = field.value || "";
    const normalized = ensureConformeRelatoPrefix(current);
    if (!normalized || current === normalized) return;
    field.value = normalized;
    field.setSelectionRange(normalized.length, normalized.length);
  }

  toggle(selector, visible) {
    const node = this.shadowRoot.querySelector(selector);
    if (node) node.hidden = !visible;
  }

  async generateReport() {
    this.saveState();
    const data = this.collectFormData();
    const errors = validateReportData(data);
    this.clearValidationErrors();
    if (errors.length) {
      this.showValidationErrors(errors);
      return;
    }

    const button = this.shadowRoot.querySelector("[data-generate]");
    this.setStatus("Gerando relatório...");
    if (button) button.disabled = true;
    try {
      const report = buildLocalReport(data);
      this.saveGeneratedReport(report, data);
      this.setStatus("Relatório gerado.", "ok");
    } catch (error) {
      this.setStatus(error.message, "error");
    } finally {
      if (button) button.disabled = false;
    }
  }

  saveGeneratedReport(report, data) {
    this.state.report = report;
    const output = this.shadowRoot.querySelector("[data-output]");
    if (output) output.value = report;
    this.storage.saveForm({ ...data, report });
  }

  clearValidationErrors() {
    this.shadowRoot.querySelectorAll("[aria-invalid='true']").forEach((field) => {
      field.removeAttribute("aria-invalid");
    });
  }

  showValidationErrors(errors) {
    const messages = [...new Set(errors.map((error) => error.message))];
    this.setStatus(`Corrija os dados: ${messages.join(" ")}`, "error");
    errors.forEach(({ field }) => {
      this.shadowRoot.querySelector(`[name="${field}"]`)?.setAttribute("aria-invalid", "true");
    });
    this.shadowRoot.querySelector(`[name="${errors[0].field}"]`)?.focus();
  }

  async copyText(text, successMessage, errorMessage) {
    if (!text || !text.trim()) {
      this.setStatus(errorMessage, "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      this.setStatus(successMessage, "ok");
    } catch {
      this.setStatus("Falha ao copiar texto.", "error");
    }
  }

  async copyReport() {
    this.copyText(this.getReportText(), "Relatório copiado.", "Nenhum relatório para copiar.");
  }

  clearForm() {
    if (!window.confirm("Limpar todos os dados do formulário?")) return;
    this.state = this.getInitialState();
    this.storage.clearForm();
    this.render();
    this.bindEvents();
    this.updateConditionalFields();
    this.setStatus("Formulário limpo.", "ok");
  }

  setStatus(message, type = "") {
    const status = this.shadowRoot.querySelector("[data-status]");
    if (!status) return;
    status.textContent = message;
    status.className = `status ${type}`.trim();
  }

  getReportText() {
    const output = this.shadowRoot.querySelector("[data-output]");
    return output?.value ?? output?.textContent ?? "";
  }
}

customElements.define("aph-report-generator", AphReportGenerator);
