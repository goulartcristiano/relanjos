import { normalizeChecklistState } from "./ui/checklist-data.js?v=20260701-4";

export class AphStorage {
  constructor(formKey = "aph-report-form-v1", checklistKey = "aph-checklist-v1") {
    this.formKey = formKey;
    this.checklistKey = checklistKey;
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

  loadChecklist(defaultState) {
    try {
      const saved = localStorage.getItem(this.checklistKey);
      return saved ? normalizeChecklistState({ ...defaultState, ...JSON.parse(saved) }) : defaultState;
    } catch {
      localStorage.removeItem(this.checklistKey);
      return defaultState;
    }
  }

  saveChecklist(data) {
    localStorage.setItem(this.checklistKey, JSON.stringify(data));
  }

  clearChecklist() {
    localStorage.removeItem(this.checklistKey);
  }
}
