import { normalizeChecklistState } from "./ui/checklist-data.js?v=20260701-10";

export class AphStorage {
  constructor(formKey = "aph-report-form-v1", checklistKey = "aph-checklist-vtr-v1", almoxChecklistKey = "aph-checklist-almox-v1") {
    this.formKey = formKey;
    this.checklistKey = checklistKey;
    this.almoxChecklistKey = almoxChecklistKey;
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
      return saved ? normalizeChecklistState({ ...defaultState, ...JSON.parse(saved) }, categories) : defaultState;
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
      return saved ? normalizeChecklistState({ ...defaultState, ...JSON.parse(saved) }, categories) : defaultState;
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
}
