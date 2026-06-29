import { generateGroqReport, GROQ_API_KEY } from "./js/groq.js?v=20260629-2";
import { buildLocalReport } from "./js/local-report.js?v=20260629-2";
import { getOccurrenceType, getRegistryLabel, formatTimelineTime } from "./js/report-utils.js?v=20260629-2";
import { AphStorage } from "./js/storage.js?v=20260629-2";
import { validateReportData } from "./js/validation.js?v=20260629-2";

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
      occurrenceType: "Atendimento Trauma",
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
      report: "",
      reportMode: ""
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
          grid-template-columns: auto 1fr auto;
          gap: 18px;
          align-items: center;
          margin-bottom: 14px;
        }

        .top-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          justify-content: flex-end;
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

        a.button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-height: 46px;
          padding: 10px 16px;
          border-radius: 8px;
          color: var(--brand);
          background: #dceffc;
          font-weight: 800;
          text-decoration: none;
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

        a.button:hover {
          background: #c9e5f8;
        }

        .instructions {
          margin: 0 0 18px;
          padding: 12px 14px;
          border: 1px solid var(--line);
          border-radius: 8px;
          background: #f8fbfe;
          color: var(--ink);
        }

        .instructions h2 {
          margin: 0 0 8px;
          font-size: 0.98rem;
        }

        .instructions ol {
          margin: 0;
          padding-left: 20px;
          color: var(--muted);
          line-height: 1.45;
        }

        .instructions .button {
          margin-top: 12px;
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

        .mode-badge {
          display: inline-flex;
          align-items: center;
          min-height: 26px;
          padding: 4px 8px;
          border-radius: 6px;
          background: #dceffc;
          color: var(--brand);
          font-size: 0.76rem;
          font-weight: 800;
        }

        .mode-badge.ai {
          background: #e3f5ec;
          color: var(--ok);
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
          .topbar,
          .grid,
          .fields,
          .choice-group,
          .check-grid {
            grid-template-columns: 1fr;
          }

          .topbar {
            align-items: start;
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

          .top-actions {
            width: 100%;
          }

          .top-actions a,
          .top-actions button {
            width: 100%;
          }

          .output-head {
            align-items: stretch;
            flex-direction: column;
          }
        }
      </style>

      <main class="shell">
        <header class="topbar">
          <img class="brand-logo" src="img/logo.svg" alt="Anjos da Vida">
          <div>
            <h1>Gerador de Relatórios APH</h1>
            <p class="subtitle">Atendimento pré-hospitalar em área portuária</p>
          </div>
          <div class="top-actions">
            <button class="secondary" type="button" data-api-key>Configurar API (opcional)</button>
            <button class="secondary" type="button" data-show-api-help>Criar API Groq grátis</button>
          </div>
        </header>

        <section class="instructions" aria-label="Instruções de uso" data-api-help hidden>
          <h2>Como usar</h2>
          <ol>
            <li>A chave da Groq é opcional. Sem ela, o relatório é montado pelo template local.</li>
            <li>Para usar IA, abra a Groq, crie uma chave e informe-a em Configurar API.</li>
            <li>Preencha o atendimento e clique em Gerar relatório.</li>
          </ol>
          <a class="button" href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">Abrir criação de API na Groq</a>
        </section>

        <div class="grid">
          <form autocomplete="on">
            <section class="section">
              <h2>1. Dados da ocorrência</h2>
              <div class="fields">
                ${this.selectField("Tipo de ocorrência", "occurrenceType", ["Trauma", "Caso Clínico", "Acidente de Trabalho", "Queda", "Ferimento", "Mal súbito", "Outros"])}
                <span></span>
              </div>
              <div class="fields" data-other-occurrence hidden>
                ${this.inputField("Informe o tipo de ocorrência", "otherOccurrenceType")}
              </div>
              <div class="fields">
                ${this.inputField("Data", "date", "date")}
                ${this.inputField("Horário do acionamento", "dispatchTime", "time")}
                ${this.inputField("Local", "location")}
              </div>
            </section>

            <section class="section">
              <h2>2. Contexto do atendimento</h2>
              <div class="choice-group">
                ${this.radioField("startMode", "base", "Vítima compareceu à Base")}
                ${this.radioField("startMode", "scene", "Equipe deslocou até a ocorrência")}
              </div>
              <div class="fields" data-scene-fields hidden>
                ${this.inputField("J10 Chegada ao Local da Ocorrência", "arrivalSceneTime", "time")}
              </div>
            </section>

            <section class="section">
              <h2>3. Dados da vítima</h2>
              <div class="fields">
                ${this.inputField("Nome", "victimName")}
                ${this.selectField("Sexo", "sex", ["Masculino", "Feminino", "Não informado"])}
                ${this.inputField("Idade", "age")}
                ${this.inputField("Data de nascimento", "birthDate", "date")}
                ${this.inputField("Função/profissão", "role")}
                ${this.inputField("Empresa da vítima", "victimCompany")}
                ${this.selectField("Equipamento envolvido", "equipmentInvolved", ["Não", "Sim"])}
              </div>
              <div class="fields" data-equipment-fields hidden>
                ${this.inputField("Informe o equipamento", "equipment")}
              </div>
            </section>

            <section class="section">
              <h2>4. Descrição simples</h2>
              ${this.textareaField("Descrição", "simpleDescription", "span-2")}
            </section>

            <section class="section">
              <h2>5. Avaliação</h2>
              <div class="fields">
                ${this.selectField("Situação da vítima", "victimSituation", ["", "Deambulando", "Em decúbito dorsal", "Em decúbito ventral", "Em decúbito lateral direito", "Em decúbito lateral esquerdo", "Sentado", "Encarcerado", "Outros"])}
                ${this.inputField("Estado geral", "generalState")}
              </div>
              <div class="fields" data-other-victim-situation hidden>
                ${this.inputField("Informe a situação da vítima", "otherVictimSituation")}
              </div>
              <div class="fields">
                ${this.inputField("Queixa principal", "chiefComplaint")}
                ${this.inputField("Lesões encontradas", "injuries")}
                ${this.inputField("Observações clínicas relevantes", "clinicalNotes")}
                ${this.inputField("Medicamentos de uso contínuo", "continuousMeds")}
                ${this.inputField("Histórico informado pela vítima", "history")}
              </div>
            </section>

            <section class="section">
              <h2>6. Sinais vitais</h2>
              <div class="fields">
                ${this.inputField("PA", "bp")}
                ${this.inputField("FC", "hr")}
                ${this.inputField("FR", "rr")}
                ${this.inputField("SpO2", "spo2")}
                ${this.inputField("HGT", "hgt")}
                ${this.inputField("Glasgow", "glasgow")}
              </div>
            </section>

            <section class="section">
              <h2>7. Condutas realizadas</h2>
              <div class="check-grid">
                ${["Assepsia", "Curativo simples", "Compressão local", "Imobilização", "Protocolo de cervical", "Oxigenoterapia", "Aferição dos sinais vitais", "Teste de HGT", "Orientações à vítima", "Transporte ao hospital", "Outro"].map((item) => this.checkboxField(item)).join("")}
              </div>
              <div class="fields" data-other-actions hidden>
                ${this.inputField("Outras condutas", "otherActions")}
              </div>
            </section>

            <section class="section">
              <h2>8. Destino após o APH</h2>
              <div class="choice-group">
                ${this.radioField("destination", "hospital", "Conduzida ao hospital")}
                ${this.radioField("destination", "refusal", "Recusou encaminhamento e assinou termo de recusa")}
                ${this.radioField("destination", "released", "Liberada no local / sem necessidade de transporte")}
                ${this.radioField("destination", "other", "Outro")}
              </div>
              <div class="fields" data-hospital-fields>
                ${this.inputField("Hospital de destino", "hospital")}
                ${this.inputField("Profissional que recebeu a vítima", "receiverName")}
                ${this.selectField("Função do profissional", "receiverRole", ["Médico", "Médica", "Enfermeiro", "Enfermeira", "Outro"])}
                <label>
                  <span data-registry-label>${getRegistryLabel(this.state.receiverRole)}</span>
                  <input type="text" name="receiverRegistry" value="${this.escapeAttr(this.state.receiverRegistry || "")}">
                </label>
                ${this.inputField("J09 Deslocamento ao Hospital", "hospitalDepartureTime", "time")}
                ${this.inputField("J10 Chegada ao Hospital", "hospitalArrivalTime", "time")}
              </div>
              <div class="fields" data-other-destination hidden>
                ${this.inputField("Descrição do destino", "otherDestination")}
              </div>
            </section>

            <section class="section">
              <h2>9. Linha do tempo J</h2>
              <div class="fields">
                ${this.inputField("J11 Término da Ocorrência", "finishTime", "time")}
                ${this.inputField("J12 Chegada na Base", "baseArrivalTime", "time")}
              </div>
            </section>

            <section class="section">
              <h2>10. Equipe</h2>
              <div class="fields">
                ${this.inputField("Condutor/Socorrista", "driverRescuer")}
                ${this.inputField("Socorrista", "rescuer")}
              </div>
            </section>

            <div class="actions">
              <button type="submit" data-generate>Gerar relatório</button>
              <button class="secondary" type="button" data-copy>Copiar relatório</button>
              <button class="ghost" type="button" data-clear>Limpar formulário</button>
            </div>
          </form>

          <aside class="output">
            <div class="output-head">
              <div class="output-title">
                <h2>Relatório gerado</h2>
                <span class="mode-badge ${this.state.reportMode === "ai" ? "ai" : ""}" data-report-mode ${this.state.reportMode ? "" : "hidden"}>${this.state.reportMode === "ai" ? "Com IA" : "Template local"}</span>
              </div>
              <button class="secondary" type="button" data-copy>Copiar relatório</button>
            </div>
            <textarea class="report-editor" data-output aria-label="Relatório gerado editável">${this.escapeHtml(this.state.report || "")}</textarea>
            <p class="status" data-status role="status" aria-live="polite"></p>
          </aside>
        </div>
      </main>
    `;
  }

  bindEvents() {
    const form = this.shadowRoot.querySelector("form");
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
    this.shadowRoot.querySelector("[data-output]").addEventListener("input", () => {
      this.state.report = this.getReportText();
      this.storage.saveForm({ ...this.collectFormData(), report: this.state.report, reportMode: this.state.reportMode });
    });
    this.shadowRoot.querySelector("[data-clear]").addEventListener("click", () => this.clearForm());
    this.shadowRoot.querySelector("[data-api-key]").addEventListener("click", () => this.configureApiKey());
    this.shadowRoot.querySelector("[data-show-api-help]").addEventListener("click", () => this.toggleApiHelp());
  }

  toggleApiHelp() {
    const panel = this.shadowRoot.querySelector("[data-api-help]");
    if (panel) panel.hidden = !panel.hidden;
  }

  inputField(label, name, type = "text", extraClass = "") {
    return `
      <label class="${extraClass}">
        <span>${label}</span>
        <input type="${type}" name="${name}" value="${this.escapeAttr(this.state[name] || "")}">
      </label>
    `;
  }

  textareaField(label, name, extraClass = "") {
    return `
      <label class="${extraClass}">
        <span>${label}</span>
        <textarea name="${name}">${this.escapeHtml(this.state[name] || "")}</textarea>
      </label>
    `;
  }

  selectField(label, name, options) {
    return `
      <label>
        <span>${label}</span>
        <select name="${name}">
          ${options.map((option) => `<option value="${this.escapeAttr(option)}" ${this.state[name] === option ? "selected" : ""}>${option || "Selecione"}</option>`).join("")}
        </select>
      </label>
    `;
  }

  radioField(name, value, label) {
    return `
      <label class="choice">
        <input type="radio" name="${name}" value="${value}" ${this.state[name] === value ? "checked" : ""}>
        <span>${label}</span>
      </label>
    `;
  }

  checkboxField(label) {
    const checked = this.state.actions.includes(label);
    return `
      <label class="choice">
        <input type="checkbox" name="actions" value="${this.escapeAttr(label)}" ${checked ? "checked" : ""}>
        <span>${label}</span>
      </label>
    `;
  }

  collectFormData() {
    const form = this.shadowRoot.querySelector("form");
    const formData = new FormData(form);
    const data = this.getInitialState();
    for (const key of Object.keys(data)) {
      if (key !== "actions" && key !== "report" && key !== "reportMode") data[key] = formData.get(key) || "";
    }
    data.actions = formData.getAll("actions");
    data.report = this.getReportText();
    data.reportMode = this.state.reportMode;
    return data;
  }

  updateConditionalFields() {
    const data = this.collectFormData();
    this.toggle("[data-other-occurrence]", data.occurrenceType === "Outros");
    this.toggle("[data-scene-fields]", data.startMode === "scene");
    this.toggle("[data-equipment-fields]", data.equipmentInvolved === "Sim");
    this.toggle("[data-other-victim-situation]", data.victimSituation === "Outros");
    this.toggle("[data-other-actions]", data.actions.includes("Outro"));
    this.toggle("[data-hospital-fields]", data.destination === "hospital");
    this.toggle("[data-other-destination]", data.destination === "other");
    const registryLabel = this.shadowRoot.querySelector("[data-registry-label]");
    if (registryLabel) registryLabel.textContent = getRegistryLabel(data.receiverRole);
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
    button.disabled = true;
    try {
      const apiKey = this.getApiKey();
      if (!apiKey) {
        const report = buildLocalReport(data);
        this.saveGeneratedReport(report, data, "local");
        this.setStatus("Relatório gerado sem IA.", "ok");
        return;
      }

      const generatedReport = await generateGroqReport(apiKey, data);
      const report = this.normalizeReport(generatedReport, data);
      this.saveGeneratedReport(report, data, "ai");
      this.setStatus("Relatório gerado.", "ok");
    } catch (error) {
      this.setStatus(error.message, "error");
    } finally {
      button.disabled = false;
    }
  }

  getApiKey() {
    return GROQ_API_KEY || this.storage.getApiKey();
  }

  saveGeneratedReport(report, data, mode) {
    this.state.report = report;
    this.state.reportMode = mode;
    this.shadowRoot.querySelector("[data-output]").value = report;
    this.storage.saveForm({ ...data, report, reportMode: mode });
    this.updateReportMode(mode);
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

  updateReportMode(mode) {
    const badge = this.shadowRoot.querySelector("[data-report-mode]");
    if (!badge) return;
    badge.hidden = !mode;
    badge.textContent = mode === "ai" ? "Com IA" : "Template local";
    badge.classList.toggle("ai", mode === "ai");
  }

  configureApiKey() {
    const current = this.storage.getApiKey();
    const apiKey = window.prompt("Chave da API Groq", current);
    if (apiKey === null) return;
    if (apiKey.trim()) {
      this.storage.saveApiKey(apiKey);
      this.setStatus("Chave da API salva neste navegador.", "ok");
    } else {
      this.storage.saveApiKey("");
      this.setStatus("Chave da API removida.", "ok");
    }
  }

  async copyReport() {
    const report = this.getReportText();
    if (!report.trim()) {
      this.setStatus("Nenhum relatório para copiar.", "error");
      return;
    }
    await navigator.clipboard.writeText(report);
    this.setStatus("Relatório copiado.", "ok");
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
    status.textContent = message;
    status.className = `status ${type}`.trim();
  }

  getReportText() {
    const output = this.shadowRoot.querySelector("[data-output]");
    return output?.value ?? output?.textContent ?? "";
  }

  normalizeReport(report, data) {
    if (!report) return "";
    const occurrenceLine = `*Ocorrência*: ${getOccurrenceType(data)}`;
    let normalizedReport = report.replace(/[ \t]+(\*J(?:09|10|11|12)-\*)/g, "\n$1");
    normalizedReport = normalizedReport.replace(/\n{3,}/g, "\n\n");
    normalizedReport = this.ensureHospitalTimelineLines(normalizedReport, data);
    normalizedReport = this.normalizeTeamLabels(normalizedReport);
    if (/^\*Ocorrência\*:\s*.*$/m.test(report)) {
      return normalizedReport.replace(/^\*Ocorrência\*:\s*.*$/m, occurrenceLine);
    }
    return `${occurrenceLine}\n\n${normalizedReport}`;
  }

  normalizeTeamLabels(report) {
    return report
      .replace(/^\*Cond\.\/Socorrista\*:\s*(.*)$/gm, "*Cond./Socorrista: * $1")
      .replace(/^\*Socorrista\*:\s*(.*)$/gm, "*Socorrista:* $1");
  }

  ensureHospitalTimelineLines(report, data) {
    const hasHospitalDeparture = /\*J09-\*\s*(?:\d{2}:\d{2}hs|\*{4})\s*Deslocamento ao Hospital/i.test(report);
    const hasHospitalArrival = /\*J10-\*\s*(?:\d{2}:\d{2}hs|\*{4})\s*Chegada ao Hospital/i.test(report);
    if (hasHospitalDeparture && hasHospitalArrival) return report;

    const departureTime = data.destination === "hospital" ? formatTimelineTime(data.hospitalDepartureTime) : "****";
    const arrivalTime = data.destination === "hospital" ? formatTimelineTime(data.hospitalArrivalTime) : "****";
    const linesToInsert = [];
    if (!hasHospitalDeparture) linesToInsert.push(`*J09-* ${departureTime} Deslocamento ao Hospital`);
    if (!hasHospitalArrival) linesToInsert.push(`*J10-* ${arrivalTime} Chegada ao Hospital`);

    const lines = report.split("\n");
    const insertIndex = lines.findIndex((line) => /^\*J11-\*/.test(line.trim()));
    if (insertIndex >= 0) {
      lines.splice(insertIndex, 0, ...linesToInsert);
      return lines.join("\n");
    }
    return `${report.trimEnd()}\n${linesToInsert.join("\n")}`;
  }

  escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  }

  escapeAttr(value) {
    return this.escapeHtml(value).replaceAll('"', "&quot;");
  }
}

customElements.define("aph-report-generator", AphReportGenerator);
