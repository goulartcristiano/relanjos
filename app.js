import { buildLocalReport } from "./js/local-report.js?v=20261231-8";
import { getRegistryLabel, ensureConformeRelatoPrefix } from "./js/report-utils.js?v=20260701-14";
import { AphStorage } from "./js/storage.js?v=20261108-2";
import { validateReportData } from "./js/validation.js?v=20261231-3";
import { layoutTemplate } from "./js/ui/layout.js?v=20261213-2";
import { applyBrazilDateMask, toBrazilDateDisplay, toDateInputValue } from "./js/ui/date.js?v=20260701-1";
import {
  createInitialChecklistState,
  syncChecklistFromForm,
  buildChecklistSummary,
  buildMissingItemsReport,
  CHECKLIST_CATEGORIES,
  ALMOX_CHECKLIST_CATEGORIES,
  CHECKLIST_PROFILES
} from "./js/ui/checklist-data.js?v=20261231-1";
import { checklistTemplate } from "./js/ui/checklist.js?v=20261211-1";
import {
  buildDigitalBookReport,
  createInitialDigitalBookState,
  digitalBookTemplate,
  normalizeDigitalBookState
} from "./js/ui/digital-book.js?v=20261108-4";
import { DIGITAL_BOOK_DATA, DIGITAL_BOOK_FIELD_NAMES } from "./js/ui/digital-book-data.js?v=20261108-3";

class AphReportGenerator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.themeStorageKey = "aph-ui-theme-v1";
    this.theme = localStorage.getItem(this.themeStorageKey) === "dark" ? "dark" : "light";
    this.dataset.theme = this.theme;
    this.storage = new AphStorage();
    this.reportState = this.getInitialReportState();
    this.vtrChecklistState = createInitialChecklistState(CHECKLIST_CATEGORIES);
    this.almoxChecklistState = createInitialChecklistState(ALMOX_CHECKLIST_CATEGORIES);
    this.digitalBookState = createInitialDigitalBookState();
    this.activeView = "report";
    this.shiftResetInterval = null;
    this.viewportContentObserver = null;
    this.handleViewportResize = () => this.updateViewportHeight();
    this.handleShiftResetVisibility = () => {
      if (!document.hidden) this.applyOperationalShiftReset();
    };
  }

  connectedCallback() {
    this.loadState();
    this.render();
    this.bindAllEvents();
    this.updateConditionalFields();
    window.addEventListener("resize", this.handleViewportResize);
    this.observeViewportContent();
    this.updateViewportHeight();
    if (this.shiftResetInterval) window.clearInterval(this.shiftResetInterval);
    this.shiftResetInterval = window.setInterval(() => this.applyOperationalShiftReset(), 30000);
    document.addEventListener("visibilitychange", this.handleShiftResetVisibility);
  }

  disconnectedCallback() {
    if (this.shiftResetInterval) {
      window.clearInterval(this.shiftResetInterval);
      this.shiftResetInterval = null;
    }
    window.removeEventListener("resize", this.handleViewportResize);
    this.viewportContentObserver?.disconnect();
    this.viewportContentObserver = null;
    document.removeEventListener("visibilitychange", this.handleShiftResetVisibility);
  }

  getInitialReportState() {
    const hoje = new Date();
    const dataHoje = [
      hoje.getFullYear(),
      String(hoje.getMonth() + 1).padStart(2, "0"),
      String(hoje.getDate()).padStart(2, "0")
    ].join("-");
    return {
      occurrenceType: "Caso Clínico",
      otherOccurrenceType: "",
      date: dataHoje,
      dispatchTime: "",
      location: "",
      equipmentInvolved: "Não",
      equipment: "",
      startMode: "base",
      arrivalSceneTime: "",
      victimName: "",
      sex: "Não informado",
      age: "",
      birthDate: "",
      role: "",
      victimCompany: "",
      manualDescription: "Não",
      simpleDescription: "",
      victimSituation: "",
      otherVictimSituation: "",
      generalState: "LOC",
      chiefComplaint: "",
      hasInjuries: "Não",
      injuries: "",
      hasClinicalNotes: "Não",
      clinicalNotes: "",
      hasContinuousMeds: "Não",
      continuousMeds: "",
      hasHistory: "Não",
      history: "",
      hasAllergies: "Não",
      allergies: "",
      bp: "",
      hr: "",
      rr: "",
      spo2: "",
      hgt: "",
      glasgow: "",
      actions: ["Aferição dos sinais vitais", "Orientações à vítima"],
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
    this.applyOperationalShiftReset(false);
    this.reportState = this.storage.loadForm(this.getInitialReportState());
    this.vtrChecklistState = this.storage.loadChecklist(this.vtrChecklistState, CHECKLIST_CATEGORIES);
    this.almoxChecklistState = this.storage.loadAlmoxChecklist(this.almoxChecklistState, ALMOX_CHECKLIST_CATEGORIES);
    this.digitalBookState = normalizeDigitalBookState(this.storage.loadDigitalBook(this.digitalBookState));
  }

  applyOperationalShiftReset(render = true) {
    if (!this.storage.clearOperationalDataAtShiftIfDue()) return;

    this.vtrChecklistState = createInitialChecklistState(CHECKLIST_CATEGORIES);
    this.almoxChecklistState = createInitialChecklistState(ALMOX_CHECKLIST_CATEGORIES);
    this.reportState = this.getInitialReportState();
    this.digitalBookState = createInitialDigitalBookState();
    if (render) {
      this.render();
      this.bindAllEvents();
      this.updateConditionalFields();
      this.observeViewportContent();
      this.updateViewportHeight();
    }
  }

  saveState() {
    const data = this.collectFormData();
    this.reportState = { ...this.reportState, ...data };
    this.storage.saveForm(this.reportState);
  }

  saveChecklistState(kind = "vtr") {
    const form = this.shadowRoot.querySelector(`[data-checklist-form="${kind}"]`);
    if (!form) return;
    if (kind === "almox") {
      this.almoxChecklistState = syncChecklistFromForm(this.almoxChecklistState, new FormData(form), ALMOX_CHECKLIST_CATEGORIES);
      this.storage.saveAlmoxChecklist(this.almoxChecklistState);
      return;
    }
    this.vtrChecklistState = syncChecklistFromForm(this.vtrChecklistState, new FormData(form), CHECKLIST_CATEGORIES);
    this.storage.saveChecklist(this.vtrChecklistState);
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
:host {
  display: block;
  min-height: 100vh;
  background:
    radial-gradient(1200px 500px at 85% -10%, rgba(23, 128, 194, 0.1), transparent 60%),
    radial-gradient(900px 420px at -10% 0%, rgba(13, 94, 156, 0.08), transparent 55%),
    linear-gradient(180deg, #f4f8fc 0%, #edf3f9 100%);
  color-scheme: light;
  --ink: #0a2540;
  --ink-2: #12395e;
  --muted: #5b7288;
  --line: #e2eaf2;
  --line-strong: #c9d9e8;
  --soft: #ffffff;
  --soft-2: #eef4fa;
  --brand: #0b5cab;
  --brand-2: #1780c2;
  --brand-deep: #084a80;
  --brand-soft: #e3f0fa;
  --danger: #c0392b;
  --danger-soft: #fdecea;
  --ok: #0e7a4d;
  --ok-soft: #e3f5ec;
  --white: #ffffff;
  --radius-lg: 20px;
  --radius-md: 14px;
  --shadow-sm: 0 1px 2px rgba(10, 37, 64, 0.05), 0 4px 14px rgba(10, 37, 64, 0.05);
  --shadow: 0 1px 2px rgba(10, 37, 64, 0.06), 0 10px 30px rgba(10, 37, 64, 0.07);
  --shadow-lg: 0 18px 44px rgba(10, 37, 64, 0.14);
  --ring: 0 0 0 4px rgba(23, 128, 194, 0.16);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

.shell {
  width: min(1180px, calc(100% - 28px));
  margin: 0 auto;
  padding: 26px 0 40px;
}

/* ---------- Header / topo ---------- */

.topbar {
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 16px;
  align-items: center;
  margin-bottom: 18px;
  padding: 16px 20px;
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.header-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  /* espaço para o botão de tema no canto superior direito */
  padding-right: 46px;
}

/* Botão de tema: pequeno, no canto superior direito do header,
   acompanhando a curva da borda. Lua no claro, sol no escuro. */
.theme-toggle {
  position: absolute;
  top: 14px;
  right: 14px;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  min-height: 36px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--soft-2);
  color: var(--brand-deep);
  cursor: pointer;
  box-shadow: none;
  transition: background 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.theme-toggle:hover {
  background: var(--brand-soft);
  transform: rotate(-12deg);
  filter: none;
}

.theme-toggle:focus-visible {
  outline: none;
  box-shadow: var(--ring);
}

.theme-toggle svg {
  width: 18px;
  height: 18px;
  display: block;
}

.theme-toggle .icon-sun {
  display: none;
}

:host([data-theme="dark"]) .theme-toggle {
  color: #fbbf24;
}

:host([data-theme="dark"]) .theme-toggle .icon-moon {
  display: none;
}

:host([data-theme="dark"]) .theme-toggle .icon-sun {
  display: block;
}

.brand-logo {
  display: block;
  width: clamp(72px, 9vw, 118px);
  height: auto;
  padding: 6px;
  background: #fff;
  border: 1px solid var(--line);
  border-radius: 14px;
}

h1 {
  margin: 0;
  color: var(--ink);
  font-size: clamp(1.45rem, 2.6vw, 2.2rem);
  line-height: 1.08;
  letter-spacing: -0.02em;
  font-weight: 800;
}

.subtitle {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 0.95rem;
}

/* Abas de navegação: controle segmentado em pílula */
.top-actions {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--soft-2);
  border: 1px solid var(--line);
  border-radius: 999px;
  justify-content: flex-end;
  flex-wrap: nowrap;
}

.view-button {
  min-width: 0;
}

.top-actions .view-button {
  min-height: 40px;
  padding: 9px 16px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-size: 0.92rem;
  font-weight: 700;
  white-space: nowrap;
  box-shadow: none;
}

.top-actions .view-button:hover {
  background: rgba(255, 255, 255, 0.75);
  color: var(--brand-deep);
  transform: none;
  filter: none;
}

.top-actions .view-button.active {
  color: var(--white);
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  box-shadow: 0 6px 16px rgba(13, 94, 156, 0.32);
}

.top-actions .view-button:focus-visible {
  outline: none;
  box-shadow: var(--ring);
}

/* ---------- Estrutura das telas ---------- */

.viewport {
  overflow: hidden;
  transition: height 0.28s ease;
}

.checklist-top-fab {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 20;
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: 999px;
  display: none;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  color: var(--white);
  font-size: 1.25rem;
  font-weight: 900;
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.15s ease, filter 0.15s ease;
}

.checklist-top-fab.is-visible {
  opacity: 1;
  pointer-events: auto;
}

.checklist-top-fab:hover {
  filter: brightness(1.08);
  transform: scale(1.06);
}

.shell[data-active-view="report"] .checklist-top-fab,
.shell[data-active-view="book"] .checklist-top-fab,
.shell[data-active-view="vtr"] .checklist-top-fab,
.shell[data-active-view="almox"] .checklist-top-fab {
  display: flex;
}

/* Atalho flutuante para descer ao rodapé (onde está o botão Avançar).
   Só aparece depois de uma falha de validação — igual ao do SAMU. */
.checklist-bottom-fab {
  position: fixed;
  left: 18px;
  bottom: 18px;
  z-index: 20;
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: 999px;
  display: none;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  color: var(--white);
  font-size: 1.25rem;
  font-weight: 900;
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  transition: transform 0.15s ease, filter 0.15s ease;
}

.checklist-bottom-fab:hover {
  filter: brightness(1.08);
  transform: scale(1.06);
}

.shell[data-validation-navigation="true"] .checklist-bottom-fab {
  display: flex;
}

.panels {
  display: flex;
  align-items: flex-start;
  width: 400%;
  transition: transform 0.42s cubic-bezier(0.2, 0.8, 0.2, 1);
  will-change: transform;
}

.panel {
  width: 25%;
  min-width: 25%;
  padding: 0 1px;
}

.viewport[data-active-view="book"] .panels {
  transform: translateX(-25%);
}

.viewport[data-active-view="vtr"] .panels {
  transform: translateX(-50%);
}

.viewport[data-active-view="almox"] .panels {
  transform: translateX(-75%);
}

.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.06fr) minmax(330px, 0.72fr);
  gap: 18px;
  align-items: start;
}

/* ---------- Livro Digital ---------- */

.digital-book-form {
  min-width: 0;
}

.digital-book-choice {
  min-width: 0;
  margin: 0 0 12px;
  padding: 0;
  border: 0;
}

.digital-book-choice legend {
  margin-bottom: 6px;
  color: var(--ink);
  font-size: 0.92rem;
  font-weight: 700;
}

.digital-book-record-list {
  display: grid;
  gap: 12px;
  margin: 12px 0;
}

.digital-book-record {
  min-width: 0;
  margin: 0;
  padding: 18px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--white);
  box-shadow: var(--shadow-sm);
}

.digital-book-record legend {
  padding: 0 8px;
  color: var(--brand-deep);
  font-weight: 800;
}

.digital-book-add,
.digital-book-remove {
  margin-top: 12px;
}

.digital-book-observation {
  display: grid;
  gap: 10px;
  margin-top: 4px;
}

/* ---------- Cabeçalhos de painel ---------- */

.report-head {
  margin-bottom: 16px;
}

.report-head h2 {
  margin: 0;
  font-size: 1.25rem;
  line-height: 1.2;
  letter-spacing: -0.01em;
  color: var(--ink);
}

.report-head p {
  margin: 5px 0 0;
  color: var(--muted);
  font-size: 0.92rem;
}

.app-footer {
  padding: 18px 0 0;
  text-align: center;
}

.app-footer a {
  color: var(--muted);
  font-size: 0.82rem;
  text-decoration: none;
  opacity: 0.82;
}

.app-footer a:hover {
  color: var(--brand);
  opacity: 1;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.app-footer img {
  display: block;
  max-width: 260px;
  margin: 0 auto;
  border-radius: 12px;
}

/* ---------- Cartões: formulário e saída ---------- */

form,
.output {
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

form {
  padding: 22px;
}

.section {
  padding: 22px 0;
  border-top: 1px solid var(--line);
}

.section:first-child {
  padding-top: 0;
  border-top: 0;
}

h2 {
  margin: 0 0 14px;
  font-size: 1.06rem;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: var(--ink);
}

/* Barrinha de destaque nos títulos das seções numeradas */
.section > h2 {
  display: flex;
  align-items: center;
  gap: 10px;
}

.section > h2::before {
  content: "";
  flex: 0 0 auto;
  width: 5px;
  height: 22px;
  border-radius: 99px;
  background: linear-gradient(180deg, var(--brand), var(--brand-2));
}

.fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 14px;
}

.fields > * {
  min-width: 0;
}

label {
  display: grid;
  gap: 7px;
  min-width: 0;
  color: var(--ink);
  font-weight: 650;
  font-size: 0.9rem;
}

/* ---------- Campos ---------- */

input,
select,
textarea {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  border: 1.5px solid var(--line-strong);
  border-radius: 12px;
  background: #fbfdff;
  color: var(--ink);
  min-height: 48px;
  padding: 11px 14px;
  outline: none;
  font-size: 0.96rem;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

input:hover,
select:hover,
textarea:hover {
  border-color: #a9c4da;
}

textarea {
  min-height: 118px;
  resize: vertical;
  line-height: 1.5;
}

input:focus,
select:focus,
textarea:focus {
  border-color: var(--brand-2);
  background: var(--white);
  box-shadow: var(--ring);
}

[aria-invalid="true"] {
  border-color: var(--danger);
  box-shadow: 0 0 0 4px rgba(192, 57, 43, 0.12);
}

.span-2 {
  grid-column: 1 / -1;
}

/* ---------- Opções de escolha (radio / checkbox) ---------- */

.choice-label {
  margin: 14px 0 6px;
  font-weight: 600;
}

.choice-group {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.check-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.choice {
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 52px;
  padding: 12px 14px;
  border: 1.5px solid var(--line-strong);
  border-radius: var(--radius-md);
  background: var(--white);
  font-weight: 650;
  color: var(--ink);
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
}

.choice:hover {
  border-color: var(--brand-2);
  box-shadow: var(--shadow-sm);
}

.choice:has(input:checked) {
  border-color: var(--brand);
  background: #eaf4fc;
  box-shadow: var(--ring);
}

.choice input {
  flex: 0 0 auto;
  width: 20px;
  min-height: 20px;
  height: 20px;
  accent-color: var(--brand);
}

/* ---------- Barra de ações do formulário ---------- */

.actions {
  position: sticky;
  bottom: 0;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 12px -22px -22px;
  padding: 16px 22px;
  background: rgba(255, 255, 255, 0.94);
  border-top: 1px solid var(--line);
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
  backdrop-filter: blur(10px);
}

/* ---------- Botões ---------- */

/* No escuro o gradiente fica claro, entao o primario usa texto escuro.
   A regra mora no seletor base (especificidade baixa) para secondary,
   ghost e abas nao selecionadas manterem a cor propria. */
:host([data-theme="dark"]) button {
  color: #06121f;
}

button {
  border: 0;
  border-radius: 12px;
  min-height: 48px;
  padding: 11px 18px;
  font-weight: 750;
  font-size: 0.96rem;
  color: var(--white);
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  box-shadow: 0 6px 16px rgba(13, 94, 156, 0.22);
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease, background 0.15s ease;
}

button:hover {
  filter: brightness(1.06);
  transform: translateY(-1px);
  box-shadow: 0 10px 22px rgba(13, 94, 156, 0.28);
}

button:active {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(13, 94, 156, 0.22);
}

button:focus-visible {
  outline: none;
  box-shadow: var(--ring);
}

button.secondary {
  color: var(--brand-deep);
  background: var(--brand-soft);
  box-shadow: none;
}

button.secondary:hover {
  background: #d3e8f8;
  filter: none;
}

button.ghost {
  color: var(--danger);
  background: var(--danger-soft);
  box-shadow: none;
}

button.ghost:hover {
  background: #fbd9d4;
  filter: none;
}

button:disabled {
  cursor: wait;
  opacity: 0.65;
  transform: none;
}

/* ---------- Painel de saída (relatório gerado) ---------- */

.output {
  position: sticky;
  top: 18px;
  padding: 22px;
}

.output-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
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
  min-height: 42px;
  padding: 9px 14px;
}

.status {
  min-height: 20px;
  margin: 12px 0 0;
  color: var(--muted);
  font-weight: 650;
  font-size: 0.9rem;
}

.error-bubble {
  position: fixed;
  z-index: 60;
  background: #b91c1c;
  color: #fff;
  font-weight: 700;
  font-size: 0.92rem;
  line-height: 1.35;
  padding: 10px 14px;
  border-radius: 12px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

.error-bubble::before {
  content: "";
  position: absolute;
  top: -6px;
  left: 18px;
  width: 12px;
  height: 12px;
  background: #b91c1c;
  transform: rotate(45deg);
  border-radius: 2px;
}

.status.warn {
  color: #b45309;
}

.status.error {
  color: var(--danger);
  background: var(--danger-soft);
  padding: 8px 12px;
  border-radius: 999px;
  width: fit-content;
}

.status.ok {
  color: var(--ok);
  background: var(--ok-soft);
  padding: 8px 12px;
  border-radius: 999px;
  width: fit-content;
}

.report-editor {
  min-height: 520px;
  max-height: 72vh;
  overflow: auto;
  margin: 0;
  padding: 16px;
  border: 1.5px solid var(--line);
  border-radius: var(--radius-md);
  background: #f8fbfd;
  color: var(--ink);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.55;
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 0.92rem;
  resize: vertical;
}

.report-editor:focus {
  border-color: var(--brand-2);
  background: var(--white);
  box-shadow: var(--ring);
}

/* ---------- Checklist ---------- */

.panel--checklist {
  background: transparent;
  border: 0;
  box-shadow: none;
  padding: 0;
  overflow-x: hidden;
}

.checklist-shell {
  display: grid;
  gap: 18px;
  min-width: 0;
  overflow-x: hidden;
}

.checklist-head {
  padding: 18px 22px;
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.checklist-head h2 {
  margin: 0;
  font-size: 1.2rem;
  letter-spacing: -0.01em;
}

.checklist-head p {
  margin: 5px 0 0;
  color: var(--muted);
  font-size: 0.95rem;
}

.checklist-form {
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
  overflow-x: hidden;
}

.checklist-tabs {
  position: sticky;
  top: 0;
  z-index: 3;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--soft);
}

.checklist-tab {
  background: transparent;
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 10px 16px;
  min-height: 42px;
  text-align: center;
  font-weight: 700;
  color: var(--muted);
  cursor: pointer;
  box-shadow: none;
}

.checklist-tab:hover {
  background: var(--soft-2);
  color: var(--brand-deep);
  transform: none;
  filter: none;
}

.checklist-tab.active {
  background: linear-gradient(135deg, var(--brand), var(--brand-2));
  color: var(--white);
  box-shadow: 0 6px 16px rgba(13, 94, 156, 0.28);
}

.checklist-tab:focus-visible {
  outline: none;
  box-shadow: var(--ring);
}

/* Botão "Avançar" no fim de cada categoria do checklist (navegação
   sequencial, igual ao Checklist APH do SAMU). */
.checklist-next-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: 22px;
}

.checklist-next-button {
  min-width: 160px;
}

.checklist-stage {
  min-width: 0;
  overflow: hidden;
  max-width: 100%;
}

.checklist-category-viewport {
  min-width: 0;
  overflow: hidden;
  max-width: 100%;
}

.checklist-category-panels {
  display: flex;
  align-items: flex-start;
  width: 100%;
  transition: transform 0.42s cubic-bezier(0.2, 0.8, 0.2, 1), height 0.28s ease;
  transform: translateX(calc(-100% * var(--checklist-index, 0)));
}

.checklist-category-panel {
  flex: 0 0 100%;
  width: 100%;
  min-width: 0;
  padding: 20px;
  overflow-x: hidden;
  max-width: 100%;
}

.checklist-category-head {
  margin-bottom: 18px;
}

.checklist-category-head h3 {
  margin: 0;
  font-size: 1.2rem;
  letter-spacing: -0.01em;
}

.checklist-subtitle {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 0.95rem;
}

.inventory-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  min-width: 0;
}

.inventory-card {
  display: grid;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: var(--white);
  min-width: 0;
  max-width: 100%;
  box-shadow: var(--shadow-sm);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.inventory-card:hover {
  border-color: #c4d9ea;
}

.inventory-card-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  align-items: baseline;
  min-width: 0;
}

.inventory-item {
  font-weight: 700;
  color: var(--ink);
  min-width: 0;
  overflow-wrap: anywhere;
  font-size: 0.98rem;
}

.inventory-expected {
  font-size: 0.8rem;
  color: var(--muted);
  font-weight: 700;
}

.inventory-legend {
  display: grid;
  grid-template-columns: minmax(70px, 88px) minmax(78px, 96px) minmax(120px, 1fr);
  gap: 12px;
  color: var(--ink);
  font-size: 0.86rem;
  font-weight: 700;
  justify-items: center;
  min-width: 0;
}

.inventory-controls {
  display: grid;
  grid-template-columns: minmax(70px, 88px) minmax(78px, 96px) minmax(120px, 1fr);
  gap: 12px;
  align-items: center;
  min-width: 0;
  max-width: 100%;
}

.inventory-radio {
  display: block;
  min-width: 0;
  position: relative;
  cursor: pointer;
}

.inventory-radio input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.inventory-radio span {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 72px;
  border: 2px solid var(--line-strong);
  border-radius: 16px;
  background: #fbfdff;
  font-size: 1.9rem;
  font-weight: 900;
  user-select: none;
  color: var(--ink);
  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;
}

.inventory-radio:hover span {
  border-color: var(--brand-2);
}

.inventory-radio:focus-within span {
  box-shadow: var(--ring);
}

.inventory-radio span.is-active {
  font-weight: 900;
}

.inventory-radio--has input:checked + span,
.inventory-radio--has span.is-active {
  color: #18f000;
  border-color: #18f000;
  background: #f2fdee;
}

.inventory-radio--missing input:checked + span,
.inventory-radio--missing span.is-active {
  color: #ff1d1d;
  border-color: #ff1d1d;
  background: #fff1f0;
}

.inventory-count input {
  min-height: 72px;
  text-align: center;
  font-size: 1.15rem;
  font-weight: 700;
  border-width: 2px;
  border-radius: 999px;
  min-width: 0;
}

.inventory-count input[readonly] {
  background: #f3f6fa;
  color: var(--muted);
}

.inventory-missing {
  display: none;
}

.inventory-observation-wrap {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.inventory-observation-toggle {
  align-self: start;
  width: auto;
  min-height: 32px;
  padding: 5px 12px;
  border: 0;
  border-radius: 999px;
  background: var(--brand-soft);
  color: var(--brand-deep);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: none;
}

.inventory-observation-toggle:hover {
  background: #d3e8f8;
  transform: none;
  filter: none;
}

.inventory-observation-field {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.inventory-observation-label {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--muted);
}

.inventory-observation {
  min-height: 74px;
  resize: vertical;
  font-size: 0.92rem;
  line-height: 1.4;
}

.inventory-observation--date {
  min-height: 56px;
  resize: none;
}

.inventory-date-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: end;
}

.inventory-date-button {
  width: 48px;
  min-width: 48px;
  min-height: 48px;
  padding: 0;
  border-radius: 14px;
  border: 1.5px solid var(--line-strong);
  background: #fff;
  color: var(--brand);
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: none;
}

.inventory-date-button:hover {
  background: var(--brand-soft);
  transform: none;
  filter: none;
}

.inventory-observation-native {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

.date-shell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: end;
}

.date-button {
  width: 48px;
  min-width: 48px;
  min-height: 48px;
  padding: 0;
  border-radius: 14px;
  border: 1.5px solid var(--line-strong);
  background: #fff;
  color: var(--brand);
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: none;
}

.date-button:hover {
  background: var(--brand-soft);
  transform: none;
  filter: none;
}

.date-native {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
}

/* ---------- Ações de relatório ---------- */

.report-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}

.report-actions button {
  flex: 1 1 180px;
}

.report-output-actions {
  margin: 0 0 14px;
}

.report-form-actions,
.digital-book-form > .actions {
  display: none;
}

.checklist-report-panel .report-editor {
  min-height: 320px;
}

@media (min-width: 961px) {
  .checklist-report-panel {
    display: flex;
    flex-direction: column;
  }

  .checklist-report-panel .report-actions {
    order: 1;
    margin: 0 0 14px;
  }

  .checklist-report-panel .report-editor {
    order: 2;
  }

  .checklist-report-panel [data-checklist-status] {
    order: 3;
  }
}

[hidden] {
  display: none !important;
}

/* ---------- Tablet / mobile ---------- */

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

  .report-output-actions {
    display: none;
  }

  .report-form-actions,
  .digital-book-form > .actions {
    display: flex;
  }

  .report-editor {
    min-height: 340px;
    max-height: none;
  }

  .inventory-grid {
    grid-template-columns: 1fr;
  }

  .inventory-card-top {
    flex-direction: column;
    align-items: flex-start;
  }

  .inventory-legend,
  .inventory-controls {
    grid-template-columns: 72px 72px minmax(0, 1fr);
    gap: 8px;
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
    padding: 14px;
  }

  .theme-toggle {
    top: 10px;
    right: 10px;
    width: 34px;
    height: 34px;
    min-height: 34px;
  }

  /* título não corre por baixo do botão de tema */
  .topbar > div:not(.header-controls) {
    padding-right: 42px;
  }

  .header-controls {
    grid-column: 1 / -1;
    width: 100%;
    padding-right: 0;
  }

  .header-controls .top-actions {
    flex: 1 1 auto;
    min-width: 0;
  }

  .brand-logo {
    width: 64px;
  }

  h1 {
    font-size: 1.2rem;
    line-height: 1.08;
  }

  .subtitle {
    margin-top: 4px;
    font-size: 0.88rem;
  }

  .top-actions {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    justify-content: stretch;
    width: 100%;
    /* Raio do fundo = raio do botão (21px, metade dos 42px) + padding (4px)
       + borda (1px). Sem isso, o 999px vira uma elipse achatada no grid 2x2
       e o canto do botão azul passa por cima da curva do fundo. */
    border-radius: 26px;
  }

  .top-actions .view-button {
    width: 100%;
    min-width: 0;
    padding: 9px 10px;
    min-height: 42px;
    font-size: 0.9rem;
    white-space: normal;
  }

  form,
  .output,
  .checklist-form,
  .checklist-head {
    padding: 16px;
  }

  .report-head {
    margin-bottom: 12px;
  }

  .app-footer {
    padding-top: 10px;
  }

  .app-footer a {
    font-size: 0.8rem;
  }

  .actions {
    margin: 10px -16px -16px;
    padding: 12px 16px;
  }

  button {
    width: 100%;
  }

  .output-head {
    align-items: stretch;
    flex-direction: column;
  }

  .checklist-tabs {
    padding: 12px 14px;
  }

  .checklist-tab {
    flex: 1 1 140px;
  }

  .inventory-legend,
  .inventory-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    max-width: 100%;
  }

  .inventory-legend {
    display: none;
  }

  .inventory-count {
    grid-column: 1 / -1;
  }

  .inventory-card-top {
    flex-direction: column;
    align-items: flex-start;
  }

  .inventory-radio span,
  .inventory-count input {
    min-height: 58px;
  }

  .inventory-radio span {
    border-radius: 14px;
    font-size: 1.5rem;
    border-width: 2px;
  }

  .inventory-count input {
    border-width: 2px;
    border-radius: 999px;
  }

  .inventory-observation {
    min-height: 62px;
  }

  .inventory-date-button {
    width: 42px;
    min-width: 42px;
    min-height: 42px;
  }

  .date-button {
    width: 42px;
    min-width: 42px;
    min-height: 42px;
  }

  .report-actions button {
    flex: 1 1 100%;
  }

  .checklist-top-fab {
    right: 14px;
    bottom: 14px;
    width: 44px;
    height: 44px;
    font-size: 1.1rem;
  }

  .checklist-bottom-fab {
    left: 14px;
    bottom: 14px;
    width: 44px;
    height: 44px;
    font-size: 1.1rem;
  }
}

:host([data-theme="dark"]) {
  color-scheme: dark;
  background:
    radial-gradient(1200px 500px at 85% -10%, rgba(23, 128, 194, 0.22), transparent 60%),
    linear-gradient(180deg, #0b1622 0%, #0a141f 100%);
  --ink: #e8f0f8;
  --ink-2: #cfe0ef;
  --muted: #9db2c6;
  --line: #22374d;
  --line-strong: #33506d;
  --soft: #101d2c;
  --soft-2: #16283a;
  --brand: #4da3e0;
  --brand-2: #6cb8ec;
  --brand-deep: #8ec9f2;
  --brand-soft: #16324a;
  --danger: #ff8a7a;
  --danger-soft: #3a1d18;
  --ok: #4ade80;
  --ok-soft: #123524;
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35), 0 4px 14px rgba(0, 0, 0, 0.3);
  --shadow: 0 1px 2px rgba(0, 0, 0, 0.4), 0 10px 30px rgba(0, 0, 0, 0.35);
  --shadow-lg: 0 18px 44px rgba(0, 0, 0, 0.5);
  --ring: 0 0 0 4px rgba(109, 184, 236, 0.25);
}

:host([data-theme="dark"]) .top-actions .view-button:hover {
  background: rgba(255, 255, 255, 0.08);
}

:host([data-theme="dark"]) .top-actions .view-button.active,
:host([data-theme="dark"]) .checklist-tab.active {
  color: #06121f;
}

:host([data-theme="dark"]) input,
:host([data-theme="dark"]) select,
:host([data-theme="dark"]) textarea {
  background: #0d1a29;
  color: var(--ink);
}

:host([data-theme="dark"]) input:hover,
:host([data-theme="dark"]) select:hover,
:host([data-theme="dark"]) textarea:hover {
  border-color: #40648a;
}

:host([data-theme="dark"]) input:focus,
:host([data-theme="dark"]) select:focus,
:host([data-theme="dark"]) textarea:focus {
  background: #0e1f31;
}

:host([data-theme="dark"]) .choice {
  background: var(--soft);
}

:host([data-theme="dark"]) .choice:has(input:checked) {
  background: #12283d;
}

:host([data-theme="dark"]) .actions {
  background: rgba(16, 29, 44, 0.94);
}

:host([data-theme="dark"]) button.secondary:hover {
  background: #1d3f5c;
}

:host([data-theme="dark"]) .inventory-card {
  background: var(--soft);
}

:host([data-theme="dark"]) .inventory-card:hover {
  border-color: #33506d;
}

:host([data-theme="dark"]) .inventory-radio span {
  background: #0d1a29;
}

:host([data-theme="dark"]) .inventory-radio--has input:checked + span,
:host([data-theme="dark"]) .inventory-radio--has span.is-active {
  background: #0f2a1a;
}

:host([data-theme="dark"]) .inventory-radio--missing input:checked + span,
:host([data-theme="dark"]) .inventory-radio--missing span.is-active {
  background: #331512;
}

:host([data-theme="dark"]) .inventory-count input[readonly] {
  background: #0d1a29;
}

:host([data-theme="dark"]) .inventory-date-button,
:host([data-theme="dark"]) .date-button {
  background: #0d1a29;
}

:host([data-theme="dark"]) .inventory-date-button:hover,
:host([data-theme="dark"]) .date-button:hover {
  background: var(--brand-soft);
}

:host([data-theme="dark"]) .inventory-observation-toggle:hover {
  background: #1d3f5c;
}

:host([data-theme="dark"]) .report-editor {
  background: #0d1a29;
}

:host([data-theme="dark"]) .report-editor:focus {
  background: #0e1f31;
}
      </style>

      ${layoutTemplate(this.reportState, this.vtrChecklistState, this.almoxChecklistState, this.digitalBookState, this.activeView)}
    `;
  }

  bindAllEvents() {
    this.bindReportEvents();
    this.bindViewEvents();
    this.bindThemeEvents();
    this.bindTopButtonEvents();
    this.bindChecklistEvents("vtr");
    this.bindChecklistEvents("almox");
    this.bindDigitalBookEvents();
  }

  bindReportEvents() {
    const form = this.shadowRoot.querySelector("form");
    if (!form) return;

    form.addEventListener("input", (event) => {
      event.target.removeAttribute("aria-invalid");
      this.saveState();
      this.updateConditionalFields();
    });

    form.addEventListener("change", (event) => {
      // Idade automatica: a DN manda. Preencheu/trocou a DN, a idade
      // recalcula sempre (idade digitada antes nao segura o valor).
      // Sem DN valida, a idade digitada na mao fica como esta.
      if (event.target.name === "birthDate") {
        this.syncAgeFromBirthDate(form);
      }
      this.saveState();
      this.updateConditionalFields();
    });

    form.addEventListener("input", (event) => {
      const target = event.target;
      if (target.matches("[data-date-visible]")) {
        const masked = applyBrazilDateMask(target.value);
        if (masked !== target.value) {
          target.value = masked;
        }
        const shell = target.closest(".date-shell");
        const picker = shell?.querySelector("[data-date-picker]");
        if (picker) picker.value = toDateInputValue(target.value);
        // Idade acompanha a DN enquanto digita (change so dispara ao
        // sair do campo; se gerar antes, ia a idade velha).
        if (target.name === "birthDate") this.syncAgeFromBirthDate(form);
      }
    });

    form.querySelectorAll("[data-date-picker]").forEach((picker) => {
      picker.addEventListener("change", (event) => {
        const shell = event.currentTarget.closest(".date-shell");
        const visible = shell?.querySelector("[data-date-visible]");
        if (!visible) return;
        visible.value = toBrazilDateDisplay(event.currentTarget.value);
        if (visible.name === "birthDate") this.syncAgeFromBirthDate(form);
      });
    });

    form.querySelectorAll("[data-date-open]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const targetId = event.currentTarget.dataset.target;
        const picker = form.querySelector(`#${CSS.escape(targetId)}`);
        if (!picker) return;
        if (typeof picker.showPicker === "function") {
          picker.showPicker();
          return;
        }
        picker.click();
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.generateReport();
    });

    this.shadowRoot.querySelectorAll(".report-output-actions [data-generate]").forEach((button) => {
      button.addEventListener("click", () => this.generateReport());
    });

    this.shadowRoot.querySelectorAll("[data-copy]").forEach((button) => {
      button.addEventListener("click", () => this.copyReport());
    });

    // Mesmo padrão dos checklists: wa.me sem número abre o WhatsApp e a
    // pessoa escolhe o grupo na hora.
    this.shadowRoot.querySelectorAll("[data-whatsapp]").forEach((button) => {
      button.addEventListener("click", () => {
        const report = this.getReportText();
        if (!report.trim()) {
          this.setStatus("Gere o relatório antes de enviar.", "error");
          return;
        }
        window.open(`https://wa.me/?text=${encodeURIComponent(report)}`, "_blank");
      });
    });

    // Estado geral vem "LOC": clicar apaga pra digitar outro estado;
    // sair do campo vazio volta "LOC" (nunca vai vazio pro relatório).
    this.shadowRoot.querySelectorAll('input[name="generalState"]').forEach((field) => {
      field.addEventListener("focus", () => {
        if (field.value.trim() === "LOC") field.value = "";
      });
      field.addEventListener("blur", () => {
        if (!field.value.trim()) {
          field.value = "LOC";
          this.saveState();
        }
      });
    });

    this.shadowRoot.querySelectorAll('textarea[name="simpleDescription"]').forEach((field) => {
      field.addEventListener("input", (event) => {
        if (this.collectFormData().manualDescription !== "Sim") return;
        this.ensureDescriptionPrefix(event.target);
      });
    });

    this.shadowRoot.querySelector("[data-output]")?.addEventListener("input", () => {
      this.reportState.report = this.getReportText();
      this.storage.saveForm(this.collectFormData());
    });

    this.shadowRoot.querySelectorAll("[data-clear]").forEach((button) => {
      button.addEventListener("click", () => this.clearForm());
    });
  }

  bindViewEvents() {
    this.shadowRoot.querySelectorAll("[data-view-target]").forEach((button) => {
      button.addEventListener("click", (event) => {
        this.setActiveView(event.currentTarget.dataset.viewTarget);
      });
    });
    this.updateViewportHeight();
  }

  bindThemeEvents() {
    const button = this.shadowRoot.querySelector("[data-theme-toggle]");
    if (!button) return;
    button.addEventListener("click", () => {
      this.theme = this.theme === "light" ? "dark" : "light";
      this.dataset.theme = this.theme;
      localStorage.setItem(this.themeStorageKey, this.theme);
      this.updateThemeButton(button);
    });
    this.updateThemeButton(button);
  }

  // O ícone (lua/sol) troca via CSS conforme o data-theme do host;
  // aqui só o rótulo acessível acompanha a ação.
  updateThemeButton(button) {
    const isDark = this.theme === "dark";
    const action = isDark ? "Ativar tema claro" : "Ativar tema escuro";
    button.setAttribute("aria-label", action);
    button.title = action;
  }

  bindTopButtonEvents() {
    const topFab = this.shadowRoot.querySelector("[data-checklist-top]");
    topFab?.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    // O botao de subir so aparece depois de rolar a pagina; no topo ele
    // ficava sobre os campos da direita.
    const updateTopFab = () => {
      topFab?.classList.toggle("is-visible", window.scrollY > 400);
    };
    window.addEventListener("scroll", updateTopFab, { passive: true });
    updateTopFab();
    // Seta flutuante para descer ao rodapé (onde está o botão Avançar).
    // Só aparece depois de uma falha de validação — igual ao do SAMU.
    this.shadowRoot.querySelector("[data-checklist-bottom]")?.addEventListener("click", () => {
      const footer = this.shadowRoot.querySelector(".app-footer");
      if (!footer) return;
      footer.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }

  bindChecklistEvents(kind) {
    const root = this.shadowRoot.querySelector(`[data-checklist-kind="${kind}"]`);
    if (!root) return;
    const form = root.querySelector(`[data-checklist-form="${kind}"]`);
    if (!form) return;
    const { profile } = this.getChecklistContext(kind);
    const addLabel = profile.detailButtonLabel || "Add observação";
    const removeLabel = `Remover ${String(profile.detailLabel || "observação").toLowerCase()}`;

    form.addEventListener("change", (event) => {
      const target = event.target;
      if (target.closest('[data-checklist-output]')) return;
      this.saveChecklistState(kind);
      this.renderChecklist(kind);
      this.setChecklistStatus(kind, "");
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
        this.updateChecklistObservation(kind, target.name, target.value);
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
        this.updateChecklistObservation(kind, visible.name, brValue);
      });
    });

    root.querySelector("[data-checklist-output]")?.addEventListener("input", (event) => {
      this.setChecklistReport(kind, event.currentTarget.value);
    });

    root.querySelectorAll("[data-checklist-category-target]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const target = event.currentTarget.dataset.checklistCategoryTarget;
        // A aba Relatorio só abre com o checklist completo (todos os
        // itens com V ou X), igual ao botão Avançar: nada de relatório
        // gerado em branco pulando direto pela aba.
        if (target === "report") {
          this.saveChecklistState(kind);
          const issue = this.getChecklistValidationIssue(kind, { allCategories: true });
          if (issue) {
            this.setActiveChecklistCategory(kind, issue.categoryId);
            this.showChecklistValidationIssue(kind, issue);
            return;
          }
        }
        this.setActiveChecklistCategory(kind, target);
      });
    });

    // Botão "Avançar" no fim de cada categoria (navegação sequencial, igual
    // ao Checklist APH do SAMU): só muda de aba quando todos os itens da
    // categoria atual estão marcados com V (tem) ou X (não tem).
    root.querySelectorAll("[data-checklist-next]").forEach((button) => {
      button.addEventListener("click", (event) => {
        const nextTarget = event.currentTarget.dataset.checklistNext;
        this.saveChecklistState(kind);
        const issue = this.getChecklistValidationIssue(kind);
        if (issue) {
          this.showChecklistValidationIssue(kind, issue);
          return;
        }
        this.setValidationNavigationVisible(false);
        this.setActiveChecklistCategory(kind, nextTarget);
        // Leva a vista de volta ao topo da próxima categoria: as abas são
        // fixas no topo, mas quem estava no fim da lista precisa voltar.
        requestAnimationFrame(() => {
          const tabs = this.shadowRoot.querySelector(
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
        this.updateChecklistObservation(kind, field.name, "");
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
      this.saveChecklistState(kind);
      const issue = this.getChecklistValidationIssue(kind, { allCategories: true });
      if (issue) {
        this.setActiveChecklistCategory(kind, issue.categoryId);
        this.showChecklistValidationIssue(kind, issue);
        return;
      }
      const { state, profile } = this.getChecklistContext(kind);
      const report = buildMissingItemsReport(state, profile);
      const output = root.querySelector("[data-checklist-output]");
      if (output) output.value = report;
      this.setChecklistReport(kind, report);
      this.setValidationNavigationVisible(false);
      this.setChecklistStatus(kind, "Relatório atualizado.", "ok");
    });

    root.querySelector("[data-checklist-copy]")?.addEventListener("click", () => {
      const output = root.querySelector("[data-checklist-output]");
      this.copyText(output?.value || "", "Relatório do checklist copiado.", "Nenhum relatório para copiar.");
    });

    // Sem número no link: o WhatsApp abre e deixa escolher o contato na
    // hora, no próprio app. No PC abre o WhatsApp Web e pede a conversa.
    root.querySelector("[data-checklist-whatsapp]")?.addEventListener("click", () => {
      const { state, profile } = this.getChecklistContext(kind);
      const report = root.querySelector("[data-checklist-output]")?.value || buildChecklistSummary(state, profile);
      const url = `https://wa.me/?text=${encodeURIComponent(report)}`;
      window.open(url, "_blank");
    });

    root.querySelector("[data-checklist-reset]")?.addEventListener("click", () => {
      if (!window.confirm("Limpar todos os dados do checklist?")) return;
      if (kind === "almox") {
        this.almoxChecklistState = createInitialChecklistState(ALMOX_CHECKLIST_CATEGORIES);
        this.storage.clearAlmoxChecklist();
      } else {
        this.vtrChecklistState = createInitialChecklistState(CHECKLIST_CATEGORIES);
        this.storage.clearChecklist();
      }
      this.renderChecklist(kind);
      this.setValidationNavigationVisible(false);
      this.setChecklistStatus(kind, "Checklist limpo.", "ok");
    });
  }

  bindDigitalBookEvents() {
    const form = this.shadowRoot.querySelector("[data-digital-book-form]");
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
      this.saveDigitalBookState();
      this.updateDigitalBookConditionalFields();
    });
    form.addEventListener("change", (event) => {
      const target = event.target;
      if (target.matches("[data-date-picker]")) {
        const visible = target.closest(".date-shell")?.querySelector("[data-date-visible]");
        if (visible) visible.value = toBrazilDateDisplay(target.value);
      }
      this.saveDigitalBookState();
      this.updateDigitalBookConditionalFields();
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
        this.saveDigitalBookState();
        this.addDigitalBookRecord(listName);
        return;
      }

      if (target.hasAttribute("data-book-remove")) {
        const record = target.closest("[data-book-record]");
        const list = record?.dataset.bookRecord;
        if (!record || !list) return;
        this.saveDigitalBookState();
        const index = [...form.querySelectorAll(`[data-book-record="${list}"]`)].indexOf(record);
        if (index < 0) return;
        this.digitalBookState[list].splice(index, 1);
        this.renderDigitalBook();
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
        this.saveDigitalBookState();
      }
    });

    this.shadowRoot.querySelector("[data-digital-book-output]")?.addEventListener("input", (event) => {
      this.digitalBookState.report = event.currentTarget.value;
      this.storage.saveDigitalBook(this.digitalBookState);
    });
    this.shadowRoot.querySelectorAll("[data-digital-book-generate]").forEach((button) => {
      button.addEventListener("click", () => this.generateDigitalBookReport());
    });
    this.shadowRoot.querySelectorAll("[data-digital-book-copy]").forEach((button) => {
      const output = this.shadowRoot.querySelector("[data-digital-book-output]");
      button.addEventListener("click", () => this.copyText(
          output?.value || "",
          "Livro Digital copiado.",
          "Nenhum relatório para copiar.",
          "[data-digital-book-status]"
        ));
    });
    // Sem número no link: o WhatsApp abre e deixa escolher o contato na
    // hora, no próprio app. No PC abre o WhatsApp Web e pede a conversa.
    this.shadowRoot.querySelectorAll("[data-digital-book-whatsapp]").forEach((button) => {
      button.addEventListener("click", () => {
      const output = this.shadowRoot.querySelector("[data-digital-book-output]");
      const report = output?.value || buildDigitalBookReport(this.digitalBookState);
      const url = `https://wa.me/?text=${encodeURIComponent(report)}`;
      window.open(url, "_blank");
      });
    });
    this.updateDigitalBookConditionalFields();
  }

  saveDigitalBookState() {
    const form = this.shadowRoot.querySelector("[data-digital-book-form]");
    if (!form) return;

    const formData = new FormData(form);
    const state = { ...this.digitalBookState };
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

    this.digitalBookState = normalizeDigitalBookState(state);
    this.storage.saveDigitalBook(this.digitalBookState);
  }

  updateDigitalBookConditionalFields() {
    const form = this.shadowRoot.querySelector("[data-digital-book-form]");
    if (!form) return;
    form.querySelectorAll("[data-book-condition-field]").forEach((container) => {
      const field = container.dataset.bookConditionField;
      const checked = form.querySelector(`[name="${CSS.escape(field)}"]:checked`);
      const value = checked?.value ?? form.querySelector(`[name="${CSS.escape(field)}"]`)?.value ?? "";
      container.hidden = value !== container.dataset.bookConditionValue;
    });
    this.updateViewportHeight();
  }

  addDigitalBookRecord(listName) {
    const definition = DIGITAL_BOOK_DATA.records[listName];
    if (!definition || !Array.isArray(this.digitalBookState[listName])) return;
    const record = Object.fromEntries(definition.fields.map(({ name }) => [name, ""]));
    this.digitalBookState[listName].push(record);
    this.storage.saveDigitalBook(this.digitalBookState);
    this.renderDigitalBook();
    const records = this.shadowRoot.querySelectorAll(`[data-book-record="${listName}"]`);
    records[records.length - 1]?.querySelector("[data-book-record-field]")?.focus();
    this.observeViewportContent();
    this.updateViewportHeight();
  }

  generateDigitalBookReport() {
    this.saveDigitalBookState();
    const report = buildDigitalBookReport(this.digitalBookState);
    const output = this.shadowRoot.querySelector("[data-digital-book-output]");
    if (output) output.value = report;
    this.digitalBookState.report = report;
    this.storage.saveDigitalBook(this.digitalBookState);
    this.setDigitalBookStatus("Livro Digital gerado.", "ok");
  }

  renderDigitalBook() {
    const panel = this.shadowRoot.querySelector(".panel--digital-book");
    if (!panel) return;
    const next = document.createElement("div");
    next.innerHTML = digitalBookTemplate(this.digitalBookState);
    panel.replaceWith(next.firstElementChild);
    this.bindDigitalBookEvents();
    this.observeViewportContent();
    this.updateViewportHeight();
  }

  setDigitalBookStatus(message, type = "") {
    const status = this.shadowRoot.querySelector("[data-digital-book-status]");
    if (!status) return;
    status.textContent = message;
    status.className = `status ${type}`.trim();
  }

  setActiveView(view) {
    if (!view || this.activeView === view) return;
    this.activeView = view;
    const shell = this.shadowRoot.querySelector("[data-shell]");
    const viewport = this.shadowRoot.querySelector("[data-viewport]");
    if (shell) shell.dataset.activeView = view;
    if (viewport) viewport.dataset.activeView = view;
    this.shadowRoot.querySelectorAll("[data-view-target]").forEach((button) => {
      const active = button.dataset.viewTarget === view;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    this.updateViewportHeight();
  }

  observeViewportContent() {
    this.viewportContentObserver?.disconnect();
    if (typeof ResizeObserver !== "function") return;

    const viewport = this.shadowRoot.querySelector("[data-viewport]");
    if (!viewport) return;
    this.viewportContentObserver = new ResizeObserver(() => this.updateViewportHeight());
    viewport.querySelectorAll(".panels > .panel, .checklist-category-panel").forEach((panel) => {
      this.viewportContentObserver.observe(panel);
    });
  }

  updateViewportHeight() {
    const viewport = this.shadowRoot.querySelector("[data-viewport]");
    if (!viewport) return;

    const panelSelector = {
      report: ".panel--report",
      book: ".panel--digital-book",
      vtr: '.panel--checklist[data-checklist-kind="vtr"]',
      almox: '.panel--checklist[data-checklist-kind="almox"]'
    }[this.activeView];
    const activePanel = panelSelector ? viewport.querySelector(panelSelector) : null;
    if (!activePanel) return;

    const categoryPanels = activePanel.querySelector(".checklist-category-panels");
    if (categoryPanels) {
      const { state } = this.getChecklistContext(this.activeView);
      const activeCategory = [...categoryPanels.children].find((panel) => panel.dataset.checklistCategory === state.activeCategory);
      if (activeCategory) {
        const categoryHeight = Math.ceil(activeCategory.getBoundingClientRect().height);
        categoryPanels.style.height = `${categoryHeight}px`;
      }
    }

    const height = Math.ceil(activePanel.getBoundingClientRect().height);
    if (height > 0 && viewport.style.height !== `${height}px`) {
      viewport.style.height = `${height}px`;
    }
  }

  setActiveChecklistCategory(kind, categoryId) {
    if (!categoryId) return;
    const { state } = this.getChecklistContext(kind);
    state.activeCategory = categoryId;
    this.saveChecklistState(kind);
    this.renderChecklist(kind);
  }

  updateChecklistObservation(kind, fieldName, value) {
    const match = /^(?:extra_)?observation_(.+)$/.exec(String(fieldName || ""));
    if (!match) return;
    const itemId = match[1];
    const normalized = String(value || "").trim().replace(/\s+/g, " ");

    const { state, save } = this.getChecklistContext(kind);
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

  setChecklistReport(kind, report) {
    const { state, save } = this.getChecklistContext(kind);
    state.report = report;
    save(state);
  }

  // Devolve o primeiro item sem marcação na categoria atual do checklist,
  // ou null quando todos estão marcados com V (tem) ou X (não tem).
  getChecklistValidationIssue(kind, { allCategories = false } = {}) {
    const { state } = this.getChecklistContext(kind);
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
  showChecklistValidationIssue(kind, issue) {
    const root = this.shadowRoot.querySelector(`.panel--checklist[data-checklist-kind="${kind}"]`);
    if (!root) return;
    const target = root.querySelector(issue.selector);
    if (!target) return;
    this.setChecklistStatus(kind, issue.message, "error");
    window.alert(issue.message);
    target.setAttribute("aria-invalid", "true");
    this.setValidationNavigationVisible(true);
    const scrollTarget = target.closest(".inventory-card") || target;
    scrollTarget.scrollIntoView({ behavior: "smooth", block: "center" });
    target.focus({ preventScroll: true });
  }

  // Exibe ou oculta o atalho para descer ao rodapé depois de uma falha
  // de validação (o botão ↓ no canto inferior esquerdo).
  setValidationNavigationVisible(visible) {
    const shell = this.shadowRoot.querySelector("[data-shell]");
    if (!shell) return;
    if (visible) shell.dataset.validationNavigation = "true";
    else delete shell.dataset.validationNavigation;
  }

  setChecklistStatus(kind, message, type = "") {
    const status = this.shadowRoot.querySelector(`.panel--checklist[data-checklist-kind="${kind}"] [data-checklist-status]`);
    if (!status) return;
    status.textContent = message;
    status.className = `status ${type}`.trim();
  }

  getChecklistContext(kind) {
    if (kind === "almox") {
      return {
        kind,
        state: this.almoxChecklistState,
        save: (state) => {
          this.almoxChecklistState = state;
          this.storage.saveAlmoxChecklist(state);
        },
        profile: { ...CHECKLIST_PROFILES.almox, kind }
      };
    }
    return {
      kind,
      state: this.vtrChecklistState,
      save: (state) => {
        this.vtrChecklistState = state;
        this.storage.saveChecklist(state);
      },
      profile: { ...CHECKLIST_PROFILES.vtr, kind }
    };
  }

  renderChecklist(kind) {
    const checklistRoot = this.shadowRoot.querySelector(`.panel--checklist[data-checklist-kind="${kind}"]`);
    if (!checklistRoot) return;
    const next = document.createElement("div");
    const { state, profile } = this.getChecklistContext(kind);
    next.innerHTML = checklistTemplate(state, profile);
    checklistRoot.replaceWith(next.firstElementChild);
    this.bindChecklistEvents(kind);
    this.observeViewportContent();
    this.updateViewportHeight();
  }

  updateConditionalFields() {
    const data = this.collectFormData();
    this.toggle("[data-other-occurrence]", data.occurrenceType === "Outros");
    this.toggle("[data-scene-fields]", data.startMode === "scene");
    this.toggle("[data-equipment-fields]", data.equipmentInvolved === "Sim");
    this.toggle("[data-manual-description-fields]", data.manualDescription === "Sim");
    this.toggle("[data-injuries-fields]", data.hasInjuries === "Sim");
    this.toggle("[data-clinical-notes-fields]", data.hasClinicalNotes === "Sim");
    this.toggle("[data-continuous-meds-fields]", data.hasContinuousMeds === "Sim");
    this.toggle("[data-history-fields]", data.hasHistory === "Sim");
    this.toggle("[data-allergies-fields]", data.hasAllergies === "Sim");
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
    this.updateViewportHeight();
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

  collectFormData() {
    const form = this.shadowRoot.querySelector("form");
    const formData = new FormData(form);
    const data = this.getInitialReportState();
    for (const key of Object.keys(data)) {
      if (key !== "actions" && key !== "report") data[key] = formData.get(key) || "";
    }
    data.actions = formData.getAll("actions");
    data.report = this.getReportText();
    return data;
  }

  // A DN manda na idade: recalcula a partir do campo de nascimento.
  // Sem DN valida, nao mexe (idade manual fica).
  syncAgeFromBirthDate(form) {
    const birthField = form.querySelector('input[name="birthDate"]');
    const ageField = form.querySelector('input[name="age"]');
    if (!birthField || !ageField) return;
    const idade = calculateAgeFromBirthDate(birthField.value);
    if (idade !== null) ageField.value = String(idade);
  }

  async generateReport() {
    const form = this.shadowRoot.querySelector("form");
    if (form) this.syncAgeFromBirthDate(form);
    this.saveState();
    const data = this.collectFormData();
    const errors = validateReportData(data);
    this.clearValidationErrors();
    if (errors.length) {
      // Limpa o relatório antigo: senão ele continua na caixa e pode ser
      // copiado/enviado achando que é o resultado da nova tentativa.
      this.reportState.report = "";
      const output = this.shadowRoot.querySelector("[data-output]");
      if (output) output.value = "";
      this.showValidationErrors(errors);
      return;
    }

    const button = this.shadowRoot.querySelector("[data-generate]");
    this.setStatus("Gerando relatório...");
    if (button) button.disabled = true;
    try {
      const report = buildLocalReport(data);
      this.saveGeneratedReport(report, data);
      const semSinaisVitais = ["bp", "hr", "rr", "spo2", "hgt", "glasgow"]
        .every((field) => !data[field].trim());
      this.setStatus(
        semSinaisVitais
          ? "Relatório gerado. Atenção: sinais vitais vazios."
          : "Relatório gerado.",
        semSinaisVitais ? "warn" : "ok"
      );
    } catch (error) {
      this.setStatus(error.message, "error");
    } finally {
      if (button) button.disabled = false;
    }
  }

  saveGeneratedReport(report, data) {
    this.reportState.report = report;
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
    // Balao flutuante junto ao primeiro campo errado: a pagina rola ate
    // ele e a mensagem aparece colada no campo, onde o socorrista olha.
    const firstField = this.shadowRoot.querySelector(`[name="${errors[0].field}"]`);
    if (firstField) {
      firstField.focus({ preventScroll: true });
      firstField.scrollIntoView({ behavior: "smooth", block: "center" });
      this.showErrorBubble(firstField, messages[0]);
    }
  }

  showErrorBubble(field, message) {
    this.hideErrorBubble();
    const bubble = document.createElement("div");
    bubble.className = "error-bubble";
    bubble.textContent = message;
    bubble.setAttribute("role", "alert");
    this.shadowRoot.appendChild(bubble);
    const place = () => {
      const rect = field.getBoundingClientRect();
      bubble.style.left = `${Math.max(8, rect.left)}px`;
      bubble.style.top = `${rect.bottom + 8}px`;
      bubble.style.maxWidth = `${Math.min(rect.width, window.innerWidth - 16)}px`;
    };
    place();
    // Reposiciona enquanto a rolagem suave acontece e ao rolar depois.
    this.errorBubblePlace = place;
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    this.errorBubbleTimer = window.setTimeout(() => this.hideErrorBubble(), 6000);
    field.addEventListener("input", () => this.hideErrorBubble(), { once: true });
    field.addEventListener("change", () => this.hideErrorBubble(), { once: true });
  }

  hideErrorBubble() {
    if (this.errorBubbleTimer) window.clearTimeout(this.errorBubbleTimer);
    if (this.errorBubblePlace) {
      window.removeEventListener("scroll", this.errorBubblePlace);
      window.removeEventListener("resize", this.errorBubblePlace);
      this.errorBubblePlace = null;
    }
    this.shadowRoot.querySelector(".error-bubble")?.remove();
  }

  async copyText(text, successMessage, errorMessage, statusSelector = "[data-status]") {
    if (!text || !text.trim()) {
      this.setStatus(errorMessage, "error", statusSelector);
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      this.setStatus(successMessage, "ok", statusSelector);
    } catch {
      this.setStatus("Falha ao copiar texto.", "error", statusSelector);
    }
  }

  async copyReport() {
    this.copyText(this.getReportText(), "Relatório copiado.", "Nenhum relatório para copiar.");
  }

  clearForm() {
    if (!window.confirm("Limpar todos os dados do formulário?")) return;
    this.reportState = this.getInitialReportState();
    this.storage.clearForm();
    this.render();
    this.bindAllEvents();
    this.updateConditionalFields();
    this.observeViewportContent();
    this.updateViewportHeight();
    this.setStatus("Formulário limpo.", "ok");
  }

  setStatus(message, type = "", selector = "[data-status]") {
    const status = this.shadowRoot.querySelector(selector);
    if (!status) return;
    status.textContent = message;
    status.className = `status ${type}`.trim();
  }

  getReportText() {
    const output = this.shadowRoot.querySelector("[data-output]");
    return output?.value ?? output?.textContent ?? "";
  }
}

// Idade a partir da DN (aceita dd/mm/aaaa ou aaaa-mm-dd).
// Retorna null se a data nao for valida ou for futura.
function calculateAgeFromBirthDate(value) {
  const text = String(value || "").trim();
  let year, month, day;
  const br = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (br) { day = +br[1]; month = +br[2]; year = +br[3]; }
  else if (iso) { year = +iso[1]; month = +iso[2]; day = +iso[3]; }
  else return null;
  const nascimento = new Date(year, month - 1, day);
  if (nascimento.getFullYear() !== year || nascimento.getMonth() !== month - 1 || nascimento.getDate() !== day) {
    return null;
  }
  const hoje = new Date();
  let idade = hoje.getFullYear() - year;
  const aniversarioPassou = hoje.getMonth() > month - 1
    || (hoje.getMonth() === month - 1 && hoje.getDate() >= day);
  if (!aniversarioPassou) idade -= 1;
  return idade >= 0 && idade <= 130 ? idade : null;
}

customElements.define("aph-report-generator", AphReportGenerator);
