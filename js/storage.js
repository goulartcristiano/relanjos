export class AphStorage {
  constructor(formKey = "aph-report-form-v1", apiKey = "aph-groq-api-key") {
    this.formKey = formKey;
    this.apiKey = apiKey;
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

  getApiKey() {
    return localStorage.getItem(this.apiKey) || "";
  }

  saveApiKey(value) {
    if (value.trim()) {
      localStorage.setItem(this.apiKey, value.trim());
    } else {
      localStorage.removeItem(this.apiKey);
    }
  }
}
