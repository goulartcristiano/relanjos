// Monta o TEXTO do Relatorio APH (o que vai para o grupo no WhatsApp).
//
// Recebe os dados do formulario (js/report-state.js) e devolve o texto
// pronto, com negrito do WhatsApp (*Campo:*). Regras que moram aqui:
// - radios Sim/Nao mandam: "Nao" = a frase nem entra no texto;
// - campos da equipe passam pelo dicionario de termos tecnicos
//   (js/termos-tecnicos.js), o relato da vitima NAO;
// - alergia sempre entra ("Nega alergia" ou "Informa ter alergia a X");
// - J sem horario sai "****" (padrao da equipe para em branco).
// Mudou alguma frase? Rode: node testes/teste-textos.mjs
import {
  formatDate,
  formatTimelineTime,
  getOccurrenceType,
  getRegistryLabel,
  getReportLocation,
  getVictimSituation,
  stripConformeRelatoPrefix
} from "./report-utils.js?v=20260701-14";
import { aplicarTermosTecnicos as tecnico } from "./termos-tecnicos.js?v=20261231-4";

export function buildLocalReport(data) {
  const lines = [
    `*Ocorrência:* ${getOccurrenceType(data)}`,
    "",
    `*Data:* ${formatDate(data.date)}`,
    `*Horário:* ${formatHeaderTime(data.dispatchTime)}`,
    `*Local:* ${getReportLocation(data)}`
  ];

  if (data.equipmentInvolved === "Sim" && data.equipment.trim()) {
    lines.push(`*Equipamento envolvido:* ${data.equipment.trim()}`);
  }

  lines.push(
    "",
    `*Nome:* ${data.victimName}`,
    `*Sexo:* ${data.sex}`,
    `*Idade:* ${formatAge(data.age)}`,
    `*DN:* ${formatDate(data.birthDate)}`,
    `*Função:* ${data.role}`,
    `*Empresa:* ${data.victimCompany}`,
    "",
    "*Descrição:*",
    buildLocalDescription(data),
    "",
    "*Sinais Vitais:*",
    `PA: ${appendUnit(data.bp, "mmHg")}`,
    `FC: ${appendUnit(data.hr, "bpm")}`,
    `FR: ${appendUnit(data.rr, "rpm")}`,
    `SpO₂: ${appendUnit(data.spo2, "%")}`,
    `HGT: ${appendUnit(data.hgt, "mg/dL")}`,
    `Glasgow: ${data.glasgow}`,
    "",
    "*Ação Imediata:*",
    ...buildLocalActions(data),
    "",
    "*Equipe:*",
    `*Cond./Socorrista:* ${data.driverRescuer}`,
    `*Socorrista:* ${data.rescuer}`,
    "",
    `*J09-* ${formatTimelineTime(data.dispatchTime)} Hora do Acionamento`
  );

  if (data.startMode === "scene") {
    lines.push(`*J10-* ${formatTimelineTime(data.arrivalSceneTime)} Chegada ao Local da Ocorrência`);
  }

  const transported = data.destination === "hospital";
  lines.push(
    `*J09-* ${transported ? formatTimelineTime(data.hospitalDepartureTime) : "****"} Deslocamento ao Hospital`,
    `*J10-* ${transported ? formatTimelineTime(data.hospitalArrivalTime) : "****"} Chegada ao Hospital`,
    `*J11-* ${formatTimelineTime(data.finishTime)} Término da Ocorrência`,
    `*J12-* ${formatTimelineTime(data.baseArrivalTime)} Chegada na Base.`
  );

  return lines.join("\n");
}

function buildLocalDescription(data) {
  const context = data.startMode === "scene" ? "para deslocamento até a ocorrência" : "na base";
  const arrival = data.startMode === "scene"
    ? "Na chegada ao local, a vítima encontrava-se"
    : "Na base, a vítima encontrava-se";
  const sentences = [
    `A equipe foi acionada ${context} para atendimento de ${getOccurrenceType(data)}`
  ];
  const victimCondition = [getVictimSituation(data), tecnico(data.generalState.trim())].filter(Boolean).join(", ");

  if (victimCondition && data.chiefComplaint.trim()) {
    sentences.push(`${arrival} ${victimCondition}, apresentando ${tecnico(data.chiefComplaint.trim())}`);
  } else if (victimCondition) {
    sentences.push(`${arrival} ${victimCondition}`);
  } else if (data.chiefComplaint.trim()) {
    sentences.push(`A vítima apresentava ${tecnico(data.chiefComplaint.trim())}`);
  }

  if (data.manualDescription === "Sim") {
    const simpleDescription = stripConformeRelatoPrefix(data.simpleDescription).trim();
    if (simpleDescription) {
      sentences.push(`Conforme relato, ${simpleDescription}`);
    }
  }
  // Radio Sim/Não manda: com "Não" a frase nem entra, mesmo se sobrou
  // texto antigo no campo. A trava de "não/nenhuma" cobre rascunhos
  // salvos de antes dos radios.
  if (data.hasInjuries !== "Não" && !isNegativeAnswer(data.injuries)) {
    sentences.push(`Durante a avaliação foi observado: ${tecnico(data.injuries.trim())}`);
  }
  if (data.hasClinicalNotes !== "Não" && !isNegativeAnswer(data.clinicalNotes)) {
    sentences.push(tecnico(data.clinicalNotes.trim()));
  }
  if (data.hasContinuousMeds !== "Não" && !isNegativeAnswer(data.continuousMeds)) {
    sentences.push(`Faz uso de medicamentos de uso contínuo: ${tecnico(data.continuousMeds.trim())}`);
  }
  if (data.hasHistory !== "Não" && !isNegativeAnswer(data.history)) {
    sentences.push(`Histórico informado: ${tecnico(data.history.trim())}`);
  }
  if (data.equipmentInvolved === "Sim" && data.equipment.trim()) {
    sentences.push(`Equipamento envolvido: ${data.equipment.trim()}`);
  }

  if (data.hasAllergies === "Sim" && !isNegativeAnswer(data.allergies)) {
    sentences.push(`Informa ter alergia a ${tecnico(data.allergies.trim())}`);
  } else {
    sentences.push("Nega alergia");
  }

  sentences.push(`Após o APH, ${buildLocalOutcome(data)}`);
  return sentences.map(ensureSentence).join(" ");
}

function buildLocalOutcome(data) {
  if (data.destination === "hospital") {
    let outcome = `a vítima foi conduzida ao hospital${data.hospital ? ` ${data.hospital.trim()}` : ""}`;
    if (data.receiverName.trim()) {
      const role = data.receiverRole ? `${data.receiverRole} ` : "";
      const registry = formatProfessionalRegistry(data);
      outcome += `, sendo recebida por ${role}${data.receiverName.trim()}${registry ? `, ${registry}` : ""}`;
    }
    return outcome;
  }
  if (data.destination === "refusal") {
    return "a vítima recusou encaminhamento ao hospital, assinando o termo de recusa de transporte";
  }
  if (data.destination === "released") {
    return "a vítima permaneceu no local/base após avaliação e orientações, sem necessidade de transporte";
  }
  if (data.destination === "other" && data.otherDestination.trim()) return data.otherDestination.trim();
  return "o destino após o atendimento não foi informado";
}

function buildLocalActions(data) {
  const actions = data.actions.filter((action) => action !== "Outro");
  if (data.actions.includes("Outro") && data.otherActions.trim()) actions.push(tecnico(data.otherActions.trim()));
  return actions.length ? actions.map((action) => `${action};`) : [""];
}

function formatProfessionalRegistry(data) {
  const registry = data.receiverRegistry.trim();
  if (!registry) return "";
  const label = getRegistryLabel(data.receiverRole);
  if (label === "Registro profissional" || registry.toLowerCase().includes(label.toLowerCase())) return registry;
  return `${label} ${registry}`;
}

function appendUnit(value, unit) {
  const text = value.trim();
  if (!text) return "";
  if (unit === "%" ? text.includes("%") : text.toLowerCase().includes(unit.toLowerCase())) return text;
  return `${text}${unit}`;
}

function ensureSentence(value) {
  const text = value.trim();
  if (!text) return "";
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function formatAge(value) {
  const text = value.trim();
  if (!text) return "";
  return /ano/i.test(text) ? text : `${text} anos`;
}

function formatHeaderTime(value) {
  return value ? `${value}hs` : "";
}

// Respostas que significam "não tem nada": não viram frase no relatório.
function isNegativeAnswer(value) {
  const text = String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[.!]+$/, "");
  return !text || /^(nao|nao tem|nenhuma|nenhum|sem lesoes|sem observacoes|nada|-)$/.test(text);
}
