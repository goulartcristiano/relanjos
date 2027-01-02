// Eventos e logica da aba "Relatorio APH": formulario, geracao do
// texto, copia/WhatsApp, balao de erro e limpeza.
//
// Convencao destes modulos (js/app/*): cada funcao recebe o componente
// principal como primeiro argumento ("app") e usa app.shadowRoot,
// app.reportState etc. Nao sao metodos de classe de proposito: assim
// cada tela vive no seu arquivo e o app.js so monta o componente.
import { buildLocalReport } from "../local-report.js?v=20270102-1";
import { createInitialReportState } from "../report-state.js?v=20270102-1";
import { getRegistryLabel, ensureConformeRelatoPrefix } from "../report-utils.js?v=20270102-1";
import { validateReportData } from "../validation.js?v=20270102-1";
import {
  applyBrazilDateMask,
  calculateAgeFromBirthDate,
  toBrazilDateDisplay,
  toDateInputValue
} from "../ui/date.js?v=20261231-1";
import { bindAllEvents, copyText, observeViewportContent, setStatus, showErrorBubble, updateViewportHeight } from "./shell-events.js?v=20261231-4";

export function bindReportEvents(app) {
    const form = app.shadowRoot.querySelector("form");
    if (!form) return;

    form.addEventListener("input", (event) => {
      event.target.removeAttribute("aria-invalid");
      saveReportState(app);
      updateConditionalFields(app);
    });

    form.addEventListener("change", (event) => {
      if (event.target.name === "occurrenceType") {
        adjustDefaultsForOccurrenceType(app, form, event.target.value);
      }
      // Idade automatica: a DN manda. Preencheu/trocou a DN, a idade
      // recalcula sempre (idade digitada antes nao segura o valor).
      // Sem DN valida, a idade digitada na mao fica como esta.
      if (event.target.name === "birthDate") {
        syncAgeFromBirthDate(app, form);
      }
      saveReportState(app);
      updateConditionalFields(app);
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
        if (target.name === "birthDate") syncAgeFromBirthDate(app, form);
      }
    });

    form.querySelectorAll("[data-date-picker]").forEach((picker) => {
      picker.addEventListener("change", (event) => {
        const shell = event.currentTarget.closest(".date-shell");
        const visible = shell?.querySelector("[data-date-visible]");
        if (!visible) return;
        visible.value = toBrazilDateDisplay(event.currentTarget.value);
        if (visible.name === "birthDate") syncAgeFromBirthDate(app, form);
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
      generateReport(app);
    });

    app.shadowRoot.querySelectorAll(".report-output-actions [data-generate]").forEach((button) => {
      button.addEventListener("click", () => generateReport(app));
    });

    app.shadowRoot.querySelectorAll("[data-copy]").forEach((button) => {
      button.addEventListener("click", () => copyReport(app));
    });

    // Mesmo padrão dos checklists: wa.me sem número abre o WhatsApp e a
    // pessoa escolhe o grupo na hora.
    app.shadowRoot.querySelectorAll("[data-whatsapp]").forEach((button) => {
      button.addEventListener("click", () => {
        const report = getReportText(app);
        if (!report.trim()) {
          setStatus(app, "Gere o relatório antes de enviar.", "error");
          return;
        }
        window.open(`https://wa.me/?text=${encodeURIComponent(report)}`, "_blank");
      });
    });

    // Estado geral vem "LOC": clicar apaga pra digitar outro estado;
    // sair do campo vazio volta "LOC". Em "Apoio" pode ficar vazio:
    // a equipe pode nao ter avaliado a vitima.
    app.shadowRoot.querySelectorAll('input[name="generalState"]').forEach((field) => {
      field.addEventListener("focus", () => {
        if (field.value.trim() === "LOC") field.value = "";
      });
      field.addEventListener("blur", () => {
        const occurrenceType = app.shadowRoot.querySelector('[name="occurrenceType"]')?.value;
        if (!field.value.trim() && occurrenceType !== "Apoio") {
          field.value = "LOC";
          saveReportState(app);
        }
      });
    });

    app.shadowRoot.querySelectorAll('textarea[name="simpleDescription"]').forEach((field) => {
      field.addEventListener("input", (event) => {
        if (collectFormData(app).manualDescription !== "Sim") return;
        ensureDescriptionPrefix(app, event.target);
      });
    });

    app.shadowRoot.querySelector("[data-output]")?.addEventListener("input", () => {
      app.reportState.report = getReportText(app);
      app.storage.saveForm(collectFormData(app));
    });

    app.shadowRoot.querySelectorAll("[data-clear]").forEach((button) => {
      button.addEventListener("click", () => clearForm(app));
    });
  }

// Ao escolher "Apoio", tira os padroes que afirmam avaliacao da
// vitima (LOC, afericao/orientacoes e destino hospital) quando eles
// ainda estao como vieram. O que a equipe ja marcou nao e apagado.
export function adjustDefaultsForOccurrenceType(app, form, occurrenceType) {
    const generalState = form.querySelector('[name="generalState"]');
    if (occurrenceType === "Apoio") {
      if (generalState?.value.trim() === "LOC") generalState.value = "";
      form.querySelectorAll('[name="actions"]').forEach((field) => {
        if (["Aferição dos sinais vitais", "Orientações à vítima"].includes(field.value)) {
          field.checked = false;
        }
      });
      const hospital = form.querySelector('[name="hospital"]');
      const otherDestination = form.querySelector('[name="destination"][value="other"]');
      const hospitalDestination = form.querySelector('[name="destination"][value="hospital"]');
      if (hospitalDestination?.checked && !hospital?.value.trim() && otherDestination) {
        otherDestination.checked = true;
      }
    } else if (generalState && !generalState.value.trim()) {
      generalState.value = "LOC";
    }
  }

export function updateConditionalFields(app) {
    const data = collectFormData(app);
    toggle(app, "[data-other-occurrence]", data.occurrenceType === "Outros");
    toggle(app, "[data-support-occurrence]", data.occurrenceType === "Apoio");
    toggle(app, "[data-scene-fields]", data.startMode === "scene");
    toggle(app, "[data-equipment-fields]", data.equipmentInvolved === "Sim");
    toggle(app, "[data-manual-description-fields]", data.manualDescription === "Sim");
    toggle(app, "[data-injuries-fields]", data.hasInjuries === "Sim");
    toggle(app, "[data-clinical-notes-fields]", data.hasClinicalNotes === "Sim");
    toggle(app, "[data-continuous-meds-fields]", data.hasContinuousMeds === "Sim");
    toggle(app, "[data-history-fields]", data.hasHistory === "Sim");
    toggle(app, "[data-allergies-fields]", data.hasAllergies === "Sim");
    toggle(app, "[data-other-victim-situation]", data.victimSituation === "Outros");
    toggle(app, "[data-other-actions]", data.actions.includes("Outro"));
    toggle(app, "[data-hospital-fields]", data.destination === "hospital");
    toggle(app, "[data-other-destination]", data.destination === "other");
    if (data.manualDescription === "Sim") {
      const field = app.shadowRoot.querySelector('textarea[name="simpleDescription"]');
      if (field && field.value.trim()) ensureDescriptionPrefix(app, field);
    }
    const registryLabel = app.shadowRoot.querySelector("[data-registry-label]");
    if (registryLabel) registryLabel.textContent = getRegistryLabel(data.receiverRole);
    updateViewportHeight(app);
  }

export function ensureDescriptionPrefix(app, field) {
    const current = field.value || "";
    const normalized = ensureConformeRelatoPrefix(current);
    if (!normalized || current === normalized) return;
    field.value = normalized;
    field.setSelectionRange(normalized.length, normalized.length);
  }

export function toggle(app, selector, visible) {
    const node = app.shadowRoot.querySelector(selector);
    if (node) node.hidden = !visible;
  }

export function collectFormData(app) {
    const form = app.shadowRoot.querySelector("form");
    const formData = new FormData(form);
    const data = createInitialReportState();
    for (const key of Object.keys(data)) {
      if (key !== "actions" && key !== "report") data[key] = formData.get(key) || "";
    }
    data.actions = formData.getAll("actions");
    data.report = getReportText(app);
    return data;
  }

// A DN manda na idade: recalcula a partir do campo de nascimento.
// Sem DN valida, nao mexe (idade manual fica).
export function syncAgeFromBirthDate(app, form) {
    const birthField = form.querySelector('input[name="birthDate"]');
    const ageField = form.querySelector('input[name="age"]');
    if (!birthField || !ageField) return;
    const idade = calculateAgeFromBirthDate(birthField.value);
    if (idade !== null) ageField.value = String(idade);
  }

export async function generateReport(app) {
    const form = app.shadowRoot.querySelector("form");
    if (form) syncAgeFromBirthDate(app, form);
    saveReportState(app);
    const data = collectFormData(app);
    const errors = validateReportData(data);
    clearValidationErrors(app);
    if (errors.length) {
      // Limpa o relatório antigo: senão ele continua na caixa e pode ser
      // copiado/enviado achando que é o resultado da nova tentativa.
      app.reportState.report = "";
      const output = app.shadowRoot.querySelector("[data-output]");
      if (output) output.value = "";
      showValidationErrors(app, errors);
      return;
    }

    const button = app.shadowRoot.querySelector("[data-generate]");
    setStatus(app, "Gerando relatório...");
    if (button) button.disabled = true;
    try {
      const report = buildLocalReport(data);
      saveGeneratedReport(app, report, data);
      const semSinaisVitais = data.occurrenceType !== "Apoio" &&
        ["bp", "hr", "rr", "spo2", "hgt", "glasgow"]
          .every((field) => !data[field].trim());
      setStatus(app, 
        semSinaisVitais
          ? "Relatório gerado. Atenção: sinais vitais vazios."
          : "Relatório gerado.",
        semSinaisVitais ? "warn" : "ok"
      );
    } catch (error) {
      setStatus(app, error.message, "error");
    } finally {
      if (button) button.disabled = false;
    }
  }

export function saveGeneratedReport(app, report, data) {
    app.reportState.report = report;
    const output = app.shadowRoot.querySelector("[data-output]");
    if (output) output.value = report;
    app.storage.saveForm({ ...data, report });
  }

export function clearValidationErrors(app) {
    app.shadowRoot.querySelectorAll("[aria-invalid='true']").forEach((field) => {
      field.removeAttribute("aria-invalid");
    });
  }

export function showValidationErrors(app, errors) {
    const messages = [...new Set(errors.map((error) => error.message))];
    setStatus(app, `Corrija os dados: ${messages.join(" ")}`, "error");
    errors.forEach(({ field }) => {
      app.shadowRoot.querySelector(`[name="${field}"]`)?.setAttribute("aria-invalid", "true");
    });
    // Balao flutuante junto ao primeiro campo errado: a pagina rola ate
    // ele e a mensagem aparece colada no campo, onde o socorrista olha.
    const firstField = app.shadowRoot.querySelector(`[name="${errors[0].field}"]`);
    if (firstField) {
      firstField.focus({ preventScroll: true });
      firstField.scrollIntoView({ behavior: "smooth", block: "center" });
      showErrorBubble(app, firstField, messages[0]);
    }
  }



export function clearForm(app) {
    if (!window.confirm("Limpar todos os dados do formulário?")) return;
    app.reportState = createInitialReportState();
    app.storage.clearForm();
    app.render();
    bindAllEvents(app);
    updateConditionalFields(app);
    observeViewportContent(app);
    updateViewportHeight(app);
    setStatus(app, "Formulário limpo.", "ok");
  }

export async function copyReport(app) {
    copyText(app, getReportText(app), "Relatório copiado.", "Nenhum relatório para copiar.");
  }




// Salva o rascunho do relatorio no aparelho (a cada mudanca do form).
export function saveReportState(app) {
  const data = collectFormData(app);
  app.reportState = { ...app.reportState, ...data };
  app.storage.saveForm(app.reportState);
}

// Texto atual da caixa "Relatorio gerado" (pode ter sido editado a mao).
export function getReportText(app) {
  const output = app.shadowRoot.querySelector("[data-output]");
  return output?.value ?? output?.textContent ?? "";
}
