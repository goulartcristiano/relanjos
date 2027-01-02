// Template HTML do formulario do Relatorio APH (as 10 secoes).
// Os nomes dos campos (name="...") sao as chaves do estado em
// js/report-state.js: renomear aqui exige renomear la, no gerador de
// texto e na validacao. Os eventos ficam em js/app/report-events.js.
import { getRegistryLabel } from "../report-utils.js?v=20270102-1";
import {
  checkboxField,
  dateField,
  inputField,
  radioField,
  selectField,
  textareaField
} from "./fields.js?v=20261231-1";
import { formButtonsTemplate } from "./buttons.js?v=20261231-1";
import { escapeAttr } from "./html.js?v=20260629-7";

const OCCURRENCE_TYPES = ["Trauma", "Caso Clínico", "Acidente de Trabalho", "Queda", "Ferimento", "Mal súbito", "Apoio", "Outros"];
const VICTIM_SITUATIONS = [
  "",
  "Deambulando",
  "Em decúbito dorsal",
  "Em decúbito ventral",
  "Em decúbito lateral direito",
  "Em decúbito lateral esquerdo",
  "Sentado",
  "Encarcerado",
  "Outros"
];
const ACTIONS = [
  "Assepsia",
  "Curativo simples",
  "Compressão local",
  "Imobilização",
  "Protocolo de cervical",
  "Oxigenoterapia",
  "Aferição dos sinais vitais",
  "Teste de HGT",
  "Orientações à vítima",
  "Transporte ao hospital",
  "Outro"
];

export function formTemplate(state) {
  return `
    <form autocomplete="on">
      <section class="section">
        <h2>1. Dados da ocorrência</h2>
        <div class="fields">
          ${selectField(state, "Tipo de ocorrência", "occurrenceType", OCCURRENCE_TYPES)}
          <span></span>
        </div>
        <div class="fields" data-other-occurrence hidden>
          ${inputField(state, "Informe o tipo de ocorrência", "otherOccurrenceType")}
        </div>
        <div class="fields" data-support-occurrence hidden>
          ${inputField(state, "Apoio a:", "supportTo")}
        </div>
        <div class="fields">
          ${dateField(state, "Data", "date")}
          ${inputField(state, "Horário do acionamento", "dispatchTime", "time")}
        </div>
      </section>

      <section class="section">
        <h2>2. Contexto do atendimento</h2>
        <div class="choice-group">
          ${radioField(state, "startMode", "base", "Vítima compareceu à Base")}
          ${radioField(state, "startMode", "scene", "Equipe deslocou até a ocorrência")}
        </div>
        <div class="fields" data-scene-fields hidden>
          ${inputField(state, "Local", "location")}
          ${inputField(state, "J10 Chegada ao Local da Ocorrência", "arrivalSceneTime", "time")}
        </div>
      </section>

      <section class="section">
        <h2>3. Dados da vítima</h2>
        <div class="fields">
          ${inputField(state, "Nome", "victimName")}
          ${selectField(state, "Sexo", "sex", ["Masculino", "Feminino", "Não informado"])}
          ${dateField(state, "Data de nascimento", "birthDate")}
          ${inputField(state, "Idade", "age")}
          ${inputField(state, "Função/profissão", "role")}
          ${inputField(state, "Empresa da vítima", "victimCompany")}
          ${selectField(state, "Equipamento envolvido", "equipmentInvolved", ["Não", "Sim"])}
        </div>
        <div class="fields" data-equipment-fields hidden>
          ${inputField(state, "Informe o equipamento", "equipment")}
        </div>
      </section>

      <section class="section">
        <h2>4. Relato da vítima?</h2>
        <div class="choice-group">
          ${radioField(state, "manualDescription", "Não", "Não")}
          ${radioField(state, "manualDescription", "Sim", "Sim")}
        </div>
        <div class="fields" data-manual-description-fields hidden>
          ${textareaField(state, "Descrição", "simpleDescription", "span-2")}
        </div>
      </section>

      <section class="section">
        <h2>5. Avaliação</h2>
        <div class="fields">
          ${selectField(state, "Situação da vítima", "victimSituation", VICTIM_SITUATIONS)}
          ${inputField(state, "Estado geral", "generalState")}
        </div>
        <div class="fields" data-other-victim-situation hidden>
          ${inputField(state, "Informe a situação da vítima", "otherVictimSituation")}
        </div>
        <div class="fields">
          ${inputField(state, "Queixa principal", "chiefComplaint")}
        </div>
        <p class="choice-label">Lesões encontradas?</p>
        <div class="choice-group">
          ${radioField(state, "hasInjuries", "Não", "Não")}
          ${radioField(state, "hasInjuries", "Sim", "Sim")}
        </div>
        <div class="fields" data-injuries-fields hidden>
          ${inputField(state, "Quais lesões foram encontradas", "injuries")}
        </div>
        <p class="choice-label">Observações clínicas relevantes?</p>
        <div class="choice-group">
          ${radioField(state, "hasClinicalNotes", "Não", "Não")}
          ${radioField(state, "hasClinicalNotes", "Sim", "Sim")}
        </div>
        <div class="fields" data-clinical-notes-fields hidden>
          ${inputField(state, "Quais observações clínicas", "clinicalNotes")}
        </div>
        <p class="choice-label">Medicamentos de uso contínuo?</p>
        <div class="choice-group">
          ${radioField(state, "hasContinuousMeds", "Não", "Não")}
          ${radioField(state, "hasContinuousMeds", "Sim", "Sim")}
        </div>
        <div class="fields" data-continuous-meds-fields hidden>
          ${inputField(state, "Quais medicamentos", "continuousMeds")}
        </div>
        <p class="choice-label">Histórico informado pela vítima?</p>
        <div class="choice-group">
          ${radioField(state, "hasHistory", "Não", "Não")}
          ${radioField(state, "hasHistory", "Sim", "Sim")}
        </div>
        <div class="fields" data-history-fields hidden>
          ${inputField(state, "Qual histórico", "history")}
        </div>
        <p class="choice-label">Alergias?</p>
        <div class="choice-group">
          ${radioField(state, "hasAllergies", "Não", "Não")}
          ${radioField(state, "hasAllergies", "Sim", "Sim")}
        </div>
        <div class="fields" data-allergies-fields hidden>
          ${inputField(state, "Alergia a quê", "allergies")}
        </div>
      </section>

      <section class="section">
        <h2>6. Sinais vitais</h2>
        <div class="fields">
          ${inputField(state, "PA", "bp")}
          ${inputField(state, "FC", "hr")}
          ${inputField(state, "FR", "rr")}
          ${inputField(state, "SpO2", "spo2")}
          ${inputField(state, "HGT", "hgt")}
          ${inputField(state, "Glasgow", "glasgow")}
        </div>
      </section>

      <section class="section">
        <h2>7. Condutas realizadas</h2>
        <div class="check-grid">
          ${ACTIONS.map((action) => checkboxField(state, action)).join("")}
        </div>
        <div class="fields" data-other-actions hidden>
          ${inputField(state, "Outras condutas", "otherActions")}
        </div>
      </section>

      <section class="section">
        <h2>8. Destino após o APH</h2>
        <div class="choice-group">
          ${radioField(state, "destination", "hospital", "Conduzida ao hospital")}
          ${radioField(state, "destination", "refusal", "Recusou encaminhamento e assinou termo de recusa")}
          ${radioField(state, "destination", "released", "Liberada no local / sem necessidade de transporte")}
          ${radioField(state, "destination", "other", "Outro")}
        </div>
        <div class="fields" data-hospital-fields>
          ${inputField(state, "Hospital de destino", "hospital")}
          ${inputField(state, "Profissional que recebeu a vítima", "receiverName")}
          ${selectField(state, "Função do profissional", "receiverRole", ["Médico", "Médica", "Enfermeiro", "Enfermeira", "Outro"])}
          <label>
            <span data-registry-label>${getRegistryLabel(state.receiverRole)}</span>
            <input type="text" name="receiverRegistry" value="${escapeAttr(state.receiverRegistry || "")}">
          </label>
          ${inputField(state, "J09 Deslocamento ao Hospital", "hospitalDepartureTime", "time")}
          ${inputField(state, "J10 Chegada ao Hospital", "hospitalArrivalTime", "time")}
        </div>
        <div class="fields" data-other-destination hidden>
          ${inputField(state, "Descrição do destino", "otherDestination")}
        </div>
      </section>

      <section class="section">
        <h2>9. Linha do tempo J</h2>
        <div class="fields">
          ${inputField(state, "J11 Término da Ocorrência", "finishTime", "time")}
          ${inputField(state, "J12 Chegada na Base", "baseArrivalTime", "time")}
        </div>
      </section>

      <section class="section">
        <h2>10. Equipe</h2>
        <div class="fields">
          ${inputField(state, "Condutor/Socorrista", "driverRescuer")}
          ${inputField(state, "Socorrista", "rescuer")}
        </div>
      </section>

      ${formButtonsTemplate()}
    </form>
  `;
}
