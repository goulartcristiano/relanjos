// =====================================================================
// Checklist ANJOS - componente principal (<aph-report-generator>)
//
// A aplicacao tem 4 telas (abas no topo):
//   1. Relatorio APH        -> js/app/report-events.js
//   2. Checklist VTR        -> js/app/checklist-events.js
//   3. Checklist Almoxarifado (mesmo codigo do VTR, outro perfil)
//   4. Livro Digital        -> js/app/digital-book-events.js
//
// Este arquivo so monta o componente: guarda o estado de cada tela,
// desenha o HTML inicial (js/ui/layout.js + js/ui/styles.js) e liga os
// eventos. A logica de cada tela vive nos modulos de js/app/, que
// recebem este componente como argumento "app".
//
// Mapa rapido do projeto:
//   js/report-state.js    estado inicial do formulario do relatorio
//   js/local-report.js    monta o texto do relatorio (WhatsApp)
//   js/termos-tecnicos.js dicionario comum -> tecnico (dor -> algia)
//   js/validation.js      regras de preenchimento e linha do tempo J
//   js/storage.js         rascunhos no aparelho + reset por turno
//   js/ui/                templates HTML de cada tela e o CSS
//   testes/               cenarios automaticos (node testes/auditoria.mjs)
//
// Sem build e sem framework: o navegador carrega os modulos direto.
// Por isso os imports tem "?v=AAAAMMDD-N": ao mudar um arquivo, suba a
// versao dele em quem importa (e o CACHE_NAME do sw.js), senao o PWA
// instalado continua com a versao antiga em cache.
// =====================================================================
import { AphStorage } from "./js/storage.js?v=20261108-2";
import { createInitialReportState } from "./js/report-state.js?v=20261231-1";
import { layoutTemplate } from "./js/ui/layout.js?v=20261213-2";
import { APP_STYLES } from "./js/ui/styles.js?v=20261231-5";
import {
  createInitialChecklistState,
  syncChecklistFromForm,
  CHECKLIST_CATEGORIES,
  ALMOX_CHECKLIST_CATEGORIES
} from "./js/ui/checklist-data.js?v=20261231-1";
import {
  createInitialDigitalBookState,
  normalizeDigitalBookState
} from "./js/ui/digital-book.js?v=20261108-4";
import {
  bindAllEvents,
  observeViewportContent,
  updateViewportHeight
} from "./js/app/shell-events.js?v=20261231-4";
import { updateConditionalFields } from "./js/app/report-events.js?v=20261231-3";

class AphReportGenerator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.themeStorageKey = "aph-ui-theme-v1";
    this.theme = localStorage.getItem(this.themeStorageKey) === "dark" ? "dark" : "light";
    this.dataset.theme = this.theme;
    this.storage = new AphStorage();
    // Estado de cada tela (o que esta preenchido agora).
    this.reportState = createInitialReportState();
    this.vtrChecklistState = createInitialChecklistState(CHECKLIST_CATEGORIES);
    this.almoxChecklistState = createInitialChecklistState(ALMOX_CHECKLIST_CATEGORIES);
    this.digitalBookState = createInitialDigitalBookState();
    this.activeView = "report";
    this.shiftResetInterval = null;
    this.viewportContentObserver = null;
    this.handleViewportResize = () => updateViewportHeight(this);
    this.handleShiftResetVisibility = () => {
      if (!document.hidden) this.applyOperationalShiftReset();
    };
  }

  connectedCallback() {
    this.loadState();
    this.render();
    bindAllEvents(this);
    updateConditionalFields(this);
    window.addEventListener("resize", this.handleViewportResize);
    observeViewportContent(this);
    updateViewportHeight(this);
    // A cada 30s confere se virou o turno (06:30/18:30) para limpar os
    // rascunhos do turno anterior. Ver js/storage.js.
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

  // Carrega os rascunhos salvos no aparelho (se houver).
  loadState() {
    this.applyOperationalShiftReset(false);
    this.reportState = this.storage.loadForm(createInitialReportState());
    this.vtrChecklistState = this.storage.loadChecklist(this.vtrChecklistState, CHECKLIST_CATEGORIES);
    this.almoxChecklistState = this.storage.loadAlmoxChecklist(this.almoxChecklistState, ALMOX_CHECKLIST_CATEGORIES);
    this.digitalBookState = normalizeDigitalBookState(this.storage.loadDigitalBook(this.digitalBookState));
  }

  // Virou o turno: apaga rascunhos e volta tudo ao estado inicial.
  applyOperationalShiftReset(render = true) {
    if (!this.storage.clearOperationalDataAtShiftIfDue()) return;

    this.vtrChecklistState = createInitialChecklistState(CHECKLIST_CATEGORIES);
    this.almoxChecklistState = createInitialChecklistState(ALMOX_CHECKLIST_CATEGORIES);
    this.reportState = createInitialReportState();
    this.digitalBookState = createInitialDigitalBookState();
    if (render) {
      this.render();
      bindAllEvents(this);
      updateConditionalFields(this);
      observeViewportContent(this);
      updateViewportHeight(this);
    }
  }

  // Desenha a aplicacao inteira (CSS + as 4 telas lado a lado; a aba
  // ativa e quem aparece, via transform no .panels).
  render() {
    this.shadowRoot.innerHTML = `
      <style>${APP_STYLES}</style>
      ${layoutTemplate(this.reportState, this.vtrChecklistState, this.almoxChecklistState, this.digitalBookState, this.activeView)}
    `;
  }
}

customElements.define("aph-report-generator", AphReportGenerator);
