const GROQ_API_KEY = "";
const GROQ_MODEL = "llama-3.3-70b-versatile";

// Em produção, a chave da API não deve ficar no frontend. Proteja a chave em um backend
// e faça o navegador chamar apenas a sua rota segura.

class AphReportGenerator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.storageKey = "aph-report-form-v1";
    this.apiStorageKey = "aph-groq-api-key";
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
    const saved = localStorage.getItem(this.storageKey);
    if (!saved) return;
    try {
      this.state = { ...this.getInitialState(), ...JSON.parse(saved) };
    } catch {
      localStorage.removeItem(this.storageKey);
    }
  }

  saveState() {
    const data = this.collectFormData();
    this.state = { ...this.state, ...data };
    localStorage.setItem(this.storageKey, JSON.stringify(this.state));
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
            <button class="secondary" type="button" data-api-key>Configurar API</button>
            <button class="secondary" type="button" data-show-api-help>Criar API Groq grátis</button>
          </div>
        </header>

        <section class="instructions" aria-label="Instruções de uso" data-api-help hidden>
          <h2>Como usar</h2>
          <ol>
            <li>Abra a página da Groq, entre na sua conta e crie uma chave.</li>
            <li>Volte aqui, clique em Configurar API e cole a chave.</li>
            <li>Preencha o atendimento e clique em Gerar relatório.</li>
          </ol>
          <a class="button" href="https://console.groq.com/keys" target="_blank" rel="noopener noreferrer">Abrir criação de API na Groq</a>
        </section>

        <div class="grid">
          <form autocomplete="on">
            <section class="section">
              <h2>1. Dados da ocorrência</h2>
              <div class="fields">
                ${this.selectField("Tipo de ocorrência", "occurrenceType", ["Atendimento Trauma", "Atendimento Clínico", "Acidente de Trabalho", "Queda", "Ferimento", "Mal súbito", "Outros"])}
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
                ${this.inputField("Estado geral", "generalState")}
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
                  <span data-registry-label>${this.getRegistryLabel(this.state.receiverRole)}</span>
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
              <h2>Relatório gerado</h2>
              <button class="secondary" type="button" data-copy>Copiar relatório</button>
            </div>
            <textarea class="report-editor" data-output aria-label="Relatório gerado editável">${this.escapeHtml(this.state.report || "")}</textarea>
            <p class="status" data-status></p>
          </aside>
        </div>
      </main>
    `;
  }

  bindEvents() {
    const form = this.shadowRoot.querySelector("form");
    form.addEventListener("input", () => {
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
      localStorage.setItem(this.storageKey, JSON.stringify({ ...this.collectFormData(), report: this.state.report }));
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
          ${options.map((option) => `<option value="${this.escapeAttr(option)}" ${this.state[name] === option ? "selected" : ""}>${option}</option>`).join("")}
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
    this.toggle("[data-other-actions]", data.actions.includes("Outro"));
    this.toggle("[data-hospital-fields]", data.destination === "hospital");
    this.toggle("[data-other-destination]", data.destination === "other");
    const registryLabel = this.shadowRoot.querySelector("[data-registry-label]");
    if (registryLabel) registryLabel.textContent = this.getRegistryLabel(data.receiverRole);
  }

  toggle(selector, visible) {
    const node = this.shadowRoot.querySelector(selector);
    if (node) node.hidden = !visible;
  }

  async generateReport() {
    this.saveState();
    const data = this.collectFormData();
    const button = this.shadowRoot.querySelector("[data-generate]");
    this.setStatus("Gerando relatório...");
    button.disabled = true;
    try {
      const apiKey = this.getApiKey();
      if (!apiKey) {
        this.configureApiKey();
        throw new Error("Configure a chave da API Groq para gerar o relatório.");
      }

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          temperature: 0.2,
          messages: [
            { role: "system", content: this.getSystemPrompt() },
            { role: "user", content: this.buildUserPrompt(data) }
          ]
        })
      });

      if (!response.ok) {
        const details = await response.text();
        throw new Error(`Falha na API Groq (${response.status}). ${details}`);
      }

      const payload = await response.json();
      const report = this.normalizeReport(payload.choices?.[0]?.message?.content?.trim(), data);
      if (!report) throw new Error("A API não retornou um relatório.");
      this.state.report = report;
      this.shadowRoot.querySelector("[data-output]").value = report;
      localStorage.setItem(this.storageKey, JSON.stringify({ ...data, report }));
      this.setStatus("Relatório gerado.", "ok");
    } catch (error) {
      this.setStatus(error.message, "error");
    } finally {
      button.disabled = false;
    }
  }

  getApiKey() {
    return GROQ_API_KEY || localStorage.getItem(this.apiStorageKey) || "";
  }

  configureApiKey() {
    const current = localStorage.getItem(this.apiStorageKey) || "";
    const apiKey = window.prompt("Chave da API Groq", current);
    if (apiKey === null) return;
    if (apiKey.trim()) {
      localStorage.setItem(this.apiStorageKey, apiKey.trim());
      this.setStatus("Chave da API salva neste navegador.", "ok");
    } else {
      localStorage.removeItem(this.apiStorageKey);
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
    localStorage.removeItem(this.storageKey);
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
    const occurrenceLine = `*Ocorrência*: ${this.getOccurrenceType(data)}`;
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

    const departureTime = data.destination === "hospital" ? this.formatTimelineTime(data.hospitalDepartureTime) : "****";
    const arrivalTime = data.destination === "hospital" ? this.formatTimelineTime(data.hospitalArrivalTime) : "****";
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

  formatTimelineTime(value) {
    return value ? `${value}hs` : "****";
  }

  getOccurrenceType(data) {
    if (data.occurrenceType === "Outros" && data.otherOccurrenceType.trim()) {
      return data.otherOccurrenceType.trim();
    }
    return data.occurrenceType;
  }

  getRegistryLabel(role) {
    if (role === "Médico" || role === "Médica") return "CRM";
    if (role === "Enfermeiro" || role === "Enfermeira") return "COREN";
    return "Registro profissional";
  }

  buildUserPrompt(data) {
    const payload = {
      dadosDaOcorrencia: {
        tipo: this.getOccurrenceType(data),
        tipoSelecionado: data.occurrenceType,
        outroTipoInformado: data.otherOccurrenceType,
        data: this.formatDate(data.date),
        horarioAcionamento: this.formatTime(data.dispatchTime),
        local: data.location
      },
      contextoDoAtendimento: {
        inicio: data.startMode === "base" ? "Vítima compareceu à Base" : "Equipe deslocou até a ocorrência",
        j09HoraDoAcionamento: this.formatTime(data.dispatchTime),
        j10ChegadaAoLocalDaOcorrencia: data.startMode === "scene" ? this.formatTime(data.arrivalSceneTime) : "",
        regra: data.startMode === "base" ? "Fluxo reduzido. Omitir chegada ao local da ocorrência." : "Inserir chegada ao local da ocorrência se informada."
      },
      dadosDaVitima: {
        nome: data.victimName,
        sexo: data.sex,
        idade: data.age,
        dataDeNascimento: this.formatDate(data.birthDate),
        funcao: data.role,
        empresaDaVitima: data.victimCompany,
        equipamentoEnvolvido: data.equipmentInvolved,
        equipamento: data.equipmentInvolved === "Sim" ? data.equipment : "",
        regraEquipamento: data.equipmentInvolved === "Sim" && data.equipment
          ? "Inserir no relatório a linha *Equipamento envolvido*: logo abaixo da linha *Local*."
          : "Não inserir linha de equipamento envolvido."
      },
      descricaoSimples: {
        texto: data.simpleDescription,
        regra: "O socorrista pode escrever em linguagem comum ou já em linguagem técnica. Se a descrição já informar destino, hospital, profissional recebedor, CRM, COREN, recusa ou liberação, use esses dados uma única vez e não repita a mesma informação em outra frase."
      },
      avaliacao: {
        estadoGeral: data.generalState,
        queixaPrincipal: data.chiefComplaint,
        lesoesEncontradas: data.injuries,
        observacoesClinicas: data.clinicalNotes,
        medicamentosDeUsoContinuo: data.continuousMeds,
        historicoInformado: data.history
      },
      sinaisVitais: {
        PA: data.bp,
        FC: data.hr,
        FR: data.rr,
        SpO2: data.spo2,
        HGT: data.hgt,
        Glasgow: data.glasgow
      },
      condutas: {
        selecionadas: data.actions,
        outras: data.actions.includes("Outro") ? data.otherActions : ""
      },
      destinoAposAph: this.buildDestination(data),
      linhaDoTempoJ: {
        j09HoraDoAcionamento: this.formatTime(data.dispatchTime) || "****",
        j10ChegadaAoLocalDaOcorrencia: data.startMode === "scene" ? this.formatTime(data.arrivalSceneTime) || "****" : "OMITIR",
        j09DeslocamentoAoHospital: data.destination === "hospital" ? this.formatTime(data.hospitalDepartureTime) || "****" : "****",
        j10ChegadaAoHospital: data.destination === "hospital" ? this.formatTime(data.hospitalArrivalTime) || "****" : "****",
        j11TerminoDaOcorrencia: this.formatTime(data.finishTime) || "****",
        j12ChegadaNaBase: this.formatTime(data.baseArrivalTime) || "****",
        regra: "Sempre inserir os J de deslocamento ao hospital e chegada ao hospital. Se não houve deslocamento ao hospital, usar exatamente ****. Cada J deve ficar em uma linha separada."
      },
      equipe: {
        condutorSocorrista: data.driverRescuer,
        socorrista: data.rescuer
      }
    };

    return `Gere somente o relatório final com base nos dados abaixo.\n\n${JSON.stringify(payload, null, 2)}`;
  }

  buildDestination(data) {
    if (data.destination === "hospital") {
      return {
        destino: "Conduzida ao hospital",
        hospital: data.hospital,
        profissionalQueRecebeu: data.receiverName,
        funcaoDoProfissional: data.receiverRole,
        tipoDeRegistro: this.getRegistryLabel(data.receiverRole),
        registroProfissional: data.receiverRegistry,
        regra: "Mencionar obrigatoriamente na descrição que a vítima foi conduzida ao hospital informado e recebida pelo profissional informado, com o registro informado. Exemplo: Após APH, vítima foi conduzida ao hospital NOME, sendo recebido pelo NOME DO PROFISSIONAL, REGISTRO. Não assumir que sempre é médico."
      };
    }
    if (data.destination === "refusal") {
      return {
        destino: "Recusou encaminhamento e assinou termo de recusa",
        j09Hospital: "****",
        j10Hospital: "****",
        textoBase: "Após atendimento pré-hospitalar, aferição dos sinais vitais e orientações pertinentes, o paciente recusou encaminhamento ao hospital, assinando o termo de recusa de transporte.",
        regra: "Mencionar obrigatoriamente na descrição a recusa de encaminhamento ao hospital e a assinatura do termo de recusa de transporte."
      };
    }
    if (data.destination === "released") {
      return {
        destino: "Liberada no local / sem necessidade de transporte",
        j09Hospital: "****",
        j10Hospital: "****",
        regra: "Mencionar obrigatoriamente na descrição que a vítima foi liberada no local/base ou permaneceu no local/base após avaliação e orientações, quando compatível. Não mencionar recusa nem hospital."
      };
    }
    return {
      destino: "Outro",
      descricao: data.otherDestination,
      j09Hospital: "****",
      j10Hospital: "****",
      regra: "Mencionar obrigatoriamente na descrição o destino descrito pelo usuário."
    };
  }

  getSystemPrompt() {
    return `
Você é um profissional especializado na redação técnica de relatórios de Atendimento Pré-Hospitalar, APH.

Sua função é transformar dados simples em um relatório técnico, objetivo, claro, profissional e formatado para WhatsApp.

Regras obrigatórias:
* Responda somente com o relatório final.
* Não explique nada.
* Não adicione comentários.
* Não use markdown extra além dos asteriscos necessários para WhatsApp.
* Nunca invente fatos.
* A linha "*Ocorrência*:" deve usar exatamente o tipo informado em dadosDaOcorrencia.tipo.
* Nunca copie "Atendimento Clínico" do modelo se o tipo informado for outro.
* Nunca invente diagnóstico médico.
* Nunca invente sinais vitais.
* Nunca aumente a gravidade da ocorrência.
* Nunca altere nomes, datas, horários, locais, empresas, hospital, CRM, COREN ou outro registro.
* Nunca altere valores dos sinais vitais.
* Se algum dado estiver vazio, não invente.
* Se não houve transporte ao hospital, não escreva que a vítima foi conduzida.
* O destino selecionado em "Destino após o APH" deve sempre aparecer no parágrafo de descrição.
* Se o destino, hospital, profissional recebedor, CRM, COREN, recusa ou liberação já estiverem informados na descrição do usuário, não duplicar essas informações.
* Quando a descrição do usuário já estiver técnica, preservar a informação técnica e apenas ajustar clareza, fluidez e formato.
* Não repetir a mesma condução, hospital, profissional ou registro em duas frases diferentes.
* Se houve recusa, mencionar que o paciente recusou encaminhamento ao hospital e assinou o termo de recusa de transporte.
* Se não houve recusa, não mencionar termo de recusa.
* Se a vítima foi liberada no local, não mencionar hospital.
* Se a vítima foi conduzida ao hospital, mencionar obrigatoriamente o hospital, o profissional que recebeu a vítima e o registro informado.
* Se a função do profissional for Médico ou Médica, tratar o registro como CRM.
* Se a função do profissional for Enfermeiro ou Enfermeira, tratar o registro como COREN.
* Se a vítima compareceu à base, não escrever que a equipe chegou ao local da ocorrência.
* Se a equipe deslocou até a ocorrência, mencionar "na chegada ao local" quando fizer sentido.
* Usar linguagem técnica, mas sem exagerar.
* Não diagnosticar hipertensão, hipoglicemia, AVC, infarto ou qualquer doença.
* Pode descrever sinais observados ou relatados, como "apresentando pressão arterial elevada", se o dado foi informado.
* Pode citar histórico informado, como "paciente relata ser hipertensa e fazer uso de losartana", se informado.

Transformações desejadas:
* "homem" -> "paciente masculino"
* "mulher" -> "paciente feminina"
* "chegou caminhando" -> "deambulando"
* "estava caminhando" -> "deambulando"
* "acordado" -> "consciente"
* "respondendo normal" -> "orientado"
* "conversando normalmente" -> "contactuante"
* "lúcido" -> "lúcido, orientado e contactuante"
* "falou que caiu" -> "relatou que sofreu queda"
* "caiu da escada" -> "queda de altura"
* "tropeçou e caiu" -> "queda de própria altura"
* "corte" -> "ferimento corto-contuso"
* "testa" -> "região frontal do crânio"
* "perto do olho" -> "região periorbital"
* "perto da sobrancelha" -> "próximo ao supercílio"
* "inchaço" -> "edema"
* "dor" -> "algia"
* "machucado" -> "lesão"
* "foi levado" -> "foi conduzido"
* "não quis ir ao hospital" -> "recusou encaminhamento ao hospital"
* "assinou a recusa" -> "assinou o termo de recusa"
* "limpou o corte" -> "realizada assepsia"
* "fez curativo" -> "realizado curativo simples"

Formato obrigatório:
*Ocorrência*: tipo informado em dadosDaOcorrencia.tipo

*Data*: DD/MM/AAAA
*Horário*: HH:MMhs
*Local*: Local informado
*Equipamento envolvido*: equipamento informado, somente se Equipamento envolvido for Sim

*Nome*: Nome da vítima
*Idade*: idade
*DN*: DD/MM/AAAA
*Função*: Função
*Empresa*: Empresa

*Descrição:*
Texto técnico em parágrafo único.

*Sinais Vitais:*
PA: valor informado
FC: valor informado
FR: valor informado
SpO₂: valor informado
HGT: valor informado
Glasgow: valor informado

*Ação Imediata:*
Conduta 1;
Conduta 2;

*Equipe:*
*Cond./Socorrista: * Nome
*Socorrista:* Nome

*J09-* HH:MMhs Hora do Acionamento
*J10-* HH:MMhs Chegada ao Local da Ocorrência
*J09-* HH:MMhs Deslocamento ao Hospital
*J10-* HH:MMhs Chegada ao Hospital
*J11-* HH:MMhs Término da Ocorrência
*J12-* HH:MMhs Chegada na Base.

Regras finais:
* Manter os asteriscos do WhatsApp exatamente.
* Manter as linhas em branco exatamente como no formato obrigatório e nos exemplos.
* Separar os blocos principais com uma linha em branco.
* Não juntar cabeçalhos, dados, descrição, sinais vitais, ação imediata, equipe e linha do tempo em um bloco único.
* Se Equipamento envolvido for "Sim", inserir a linha "*Equipamento envolvido*: valor informado" imediatamente abaixo da linha "*Local*".
* Se Equipamento envolvido for "Não" ou estiver vazio, omitir a linha de equipamento.
* Sempre inserir a linha "*J09-* **** Deslocamento ao Hospital" quando não houver deslocamento ao hospital.
* Sempre inserir a linha "*J10-* **** Chegada ao Hospital" quando não houver chegada ao hospital.
* Nunca colocar dois J na mesma linha. Cada linha J deve ficar sozinha.
* Usar "hs" nos horários.
* Usar mmHg, bpm, rpm, mg/dL quando o usuário não digitar unidade.
* Não duplicar unidades se o usuário já digitou.
* Não remover linhas importantes.
* Não deixar espaços exagerados.
* Padronizar J sempre em maiúsculo.
* Usar "Ação Imediata" com I maiúsculo.
* Na equipe, usar exatamente "*Cond./Socorrista: *" e "*Socorrista:*" como rótulos.
* Em caso de vítima que compareceu à Base, omitir a linha "Chegada ao Local da Ocorrência".
* Em caso de não transporte, manter:
  *J09-* **** Deslocamento ao Hospital
  *J10-* **** Chegada ao Hospital
`.trim();
  }

  formatDate(value) {
    if (!value) return "";
    const [year, month, day] = value.split("-");
    if (!year || !month || !day) return value;
    return `${day}/${month}/${year}`;
  }

  formatTime(value) {
    return value || "";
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
