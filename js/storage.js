// Rascunhos no aparelho (localStorage) e o reset por turno.
//
// Cada tela salva o que esta preenchido, para nao perder nada se o
// app fechar no meio do atendimento. Na virada de turno (06:30 e
// 18:30, horario de Sao Paulo) tudo e limpo: o turno novo comeca do
// zero. As chaves tem "-v1" no nome: se um dia o formato do rascunho
// mudar de um jeito incompativel, troca-se a versao da chave.
import { buildChecklistSignature, normalizeChecklistState } from "./ui/checklist-data.js?v=20260701-12";

const SHIFT_RESET_KEY = "aph-checklist-last-shift-reset-v1";
const CHECKLIST_TIME_ZONE = "America/Sao_Paulo";

export class AphStorage {
  constructor(formKey = "aph-report-form-v1", checklistKey = "aph-checklist-vtr-v1", almoxChecklistKey = "aph-checklist-almox-v1") {
    this.formKey = formKey;
    this.checklistKey = checklistKey;
    this.almoxChecklistKey = almoxChecklistKey;
    this.digitalBookKey = "aph-digital-book-v1";
  }

  loadForm(defaultState) {
    try {
      const saved = localStorage.getItem(this.formKey);
      return saved ? { ...defaultState, ...JSON.parse(saved) } : defaultState;
    } catch {
      localStorage.removeItem(this.formKey);
      return defaultState;
    }
  }

  saveForm(data) {
    localStorage.setItem(this.formKey, JSON.stringify(data));
  }

  clearForm() {
    localStorage.removeItem(this.formKey);
  }

  loadChecklist(defaultState, categories) {
    try {
      const saved = localStorage.getItem(this.checklistKey) || localStorage.getItem("aph-checklist-v1");
      return this.loadChecklistState(saved, defaultState, categories, () => this.clearChecklist());
    } catch {
      localStorage.removeItem(this.checklistKey);
      localStorage.removeItem("aph-checklist-v1");
      return defaultState;
    }
  }

  saveChecklist(data) {
    localStorage.setItem(this.checklistKey, JSON.stringify(data));
  }

  clearChecklist() {
    localStorage.removeItem(this.checklistKey);
    localStorage.removeItem("aph-checklist-v1");
  }

  loadAlmoxChecklist(defaultState, categories) {
    try {
      const saved = localStorage.getItem(this.almoxChecklistKey);
      return this.loadChecklistState(saved, defaultState, categories, () => this.clearAlmoxChecklist());
    } catch {
      localStorage.removeItem(this.almoxChecklistKey);
      return defaultState;
    }
  }

  saveAlmoxChecklist(data) {
    localStorage.setItem(this.almoxChecklistKey, JSON.stringify(data));
  }

  clearAlmoxChecklist() {
    localStorage.removeItem(this.almoxChecklistKey);
  }

  loadDigitalBook(defaultState) {
    try {
      const saved = localStorage.getItem(this.digitalBookKey);
      return saved ? { ...defaultState, ...JSON.parse(saved) } : defaultState;
    } catch {
      localStorage.removeItem(this.digitalBookKey);
      return defaultState;
    }
  }

  saveDigitalBook(data) {
    localStorage.setItem(this.digitalBookKey, JSON.stringify(data));
  }

  clearOperationalDataAtShiftIfDue(now = new Date()) {
    const currentShift = getLatestChecklistShift(now);
    const lastResetShift = localStorage.getItem(SHIFT_RESET_KEY);
    if (lastResetShift && currentShift <= lastResetShift) return false;

    this.clearChecklist();
    this.clearAlmoxChecklist();
    this.clearForm();
    localStorage.removeItem(this.digitalBookKey);
    localStorage.setItem(SHIFT_RESET_KEY, currentShift);
    return true;
  }

  loadChecklistState(saved, defaultState, categories, clearSavedState = () => {}) {
    if (!saved) return defaultState;
    const currentSignature = buildChecklistSignature(categories);
    const parsed = JSON.parse(saved);
    if (!parsed || parsed.structureSignature !== currentSignature) {
      clearSavedState();
      return defaultState;
    }
    return normalizeChecklistState({ ...defaultState, ...parsed }, categories);
  }
}

function getLatestChecklistShift(now) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: CHECKLIST_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23"
    }).formatToParts(now).map(({ type, value }) => [type, value])
  );
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  const timeInMinutes = Number(parts.hour) * 60 + Number(parts.minute);

  if (timeInMinutes < 6 * 60 + 30) {
    const previousDay = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day) - 1))
      .toISOString()
      .slice(0, 10);
    return `${previousDay}T18:30`;
  }

  return `${today}T${timeInMinutes < 18 * 60 + 30 ? "06:30" : "18:30"}`;
}
