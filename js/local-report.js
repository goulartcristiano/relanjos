// Monta o TEXTO do Relatorio APH (o que vai para o grupo no WhatsApp).
//
// Recebe os dados do formulario (js/report-state.js) e devolve o texto
// pronto, com negrito do WhatsApp (*Campo:*). Regras que moram aqui:
// - radios Sim/Nao mandam: "Nao" = a frase nem entra no texto;
// - campos da equipe passam pelo dicionario de termos tecnicos
//   (js/termos-tecnicos.js), o relato da vitima NAO;
// - alergia sempre entra ("Nega alergia" ou "Informa ter alergia a X"),
//   exceto no apoio sem avaliacao, em que "Nao" nao vira afirmacao;
// - J sem horario sai "****" (padrao da equipe para em branco).
// Mudou alguma frase? Rode: node testes/teste-textos.mjs
import {
  formatDate,
  formatTimelineTime,
  getOccurrenceType,
  getRegistryLabel,
  isSupportOccurrence,
  getReportLocation,
  getVictimSituation,
  stripConformeRelatoPrefix
} from "./report-utils.js?v=20270102-1";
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

  const victimLines = buildVictimHeaderLines(data);
  if (victimLines.length) lines.push("", ...victimLines);

  lines.push(
    "",
    "*Descrição:*",
    buildLocalDescription(data)
  );

  // Apoio sem avaliacao da vitima: sinais vitais todos em branco nao
  // viram uma secao vazia no texto. Se algo foi aferido, a secao entra.
  const hasVitalSigns = ["bp", "hr", "rr", "spo2", "hgt", "glasgow"]
    .some((field) => data[field]?.trim());
  if (!isSupportOccurrence(data) || hasVitalSigns) {
    lines.push(
      "",
      "*Sinais Vitais:*",
      `PA: ${appendUnit(data.bp, "mmHg")}`,
      `FC: ${appendUnit(data.hr, "bpm")}`,
      `FR: ${appendUnit(data.rr, "rpm")}`,
      `SpO₂: ${appendUnit(data.spo2, "%")}`,
      `HGT: ${appendUnit(data.hgt, "mg/dL")}`,
      `Glasgow: ${data.glasgow}`
    );
  }

  lines.push(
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

function buildVictimHeaderLines(data) {
  const lines = [
    ["Nome", data.victimName?.trim()],
    // "Nao informado" e o padrao do campo; em apoio sem dados da
    // vitima ele nao entra, para nao fingir uma informacao coletada.
    ["Sexo", isSupportOccurrence(data) && data.sex === "Não informado" ? "" : data.sex?.trim()],
    ["Idade", formatAge(data.age || "")],
    ["DN", formatDate(data.birthDate)],
    ["Função", data.role?.trim()],
    ["Empresa", data.victimCompany?.trim()]
  ].filter(([, value]) => value).map(([label, value]) => `*${label}:* ${value}`);

  // Fora do apoio, o cabecalho da vitima sai completo como sempre,
  // mesmo com campo em branco. No apoio, so entra o que foi coletado.
  if (!isSupportOccurrence(data)) {
    return [
      `*Nome:* ${data.victimName}`,
      `*Sexo:* ${data.sex}`,
      `*Idade:* ${formatAge(data.age)}`,
      `*DN:* ${formatDate(data.birthDate)}`,
      `*Função:* ${data.role}`,
      `*Empresa:* ${data.victimCompany}`
    ];
  }
  return lines;
}

function buildLocalDescription(data) {
  const support = isSupportOccurrence(data);
  const context = data.startMode === "scene" ? "para deslocamento até a ocorrência" : "na base";
  const arrival = data.startMode === "scene"
    ? "Na chegada ao local, a vítima encontrava-se"
    : "Na base, a vítima encontrava-se";
  const sentences = [
    support
      ? `A equipe foi acionada ${context} para prestar apoio${data.supportTo?.trim() ? ` a ${data.supportTo.trim()}` : ""}`
      : `A equipe foi acionada ${context} para atendimento de ${getOccurrenceType(data)}`
  ];
  const victimCondition = [getVictimSituation(data), tecnico(data.generalState.trim())]
    .filter(Boolean)
    .map((part) => support ? sentenceCase(part) : part)
    .join(", ");
  const chiefComplaint = support
    ? sentenceCase(tecnico(data.chiefComplaint.trim()))
    : tecnico(data.chiefComplaint.trim());

  if (victimCondition && data.chiefComplaint.trim()) {
    sentences.push(`${arrival} ${victimCondition}, apresentando ${chiefComplaint}`);
  } else if (victimCondition) {
    sentences.push(`${arrival} ${victimCondition}`);
  } else if (data.chiefComplaint.trim()) {
    sentences.push(`A vítima apresentava ${chiefComplaint}`);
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
  } else if (!support) {
    // No apoio, radio em "Nao" pode significar apenas "nao coletado";
    // nao afirmar "Nega alergia" sem ter avaliado/perguntado.
    sentences.push("Nega alergia");
  }

  sentences.push(support ? buildSupportOutcome(data) : `Após o APH, ${buildLocalOutcome(data)}`);
  return sentences.map(ensureSentence).join(" ");
}

function buildSupportOutcome(data) {
  if (data.destination === "other" && data.otherDestination.trim()) {
    const destination = data.otherDestination.trim();
    // "Ambulância de Seguro do Cruzeiro" vira frase completa; outro
    // texto livre entra depois de "Apos o apoio," como foi digitado.
    if (/^ambulância\b/i.test(destination)) {
      return `Após o apoio, a vítima foi assumida pela ${sentenceCase(destination)}`;
    }
    return `Após o apoio, ${destination}`;
  }
  return `Após o apoio, ${buildLocalOutcome(data)}`;
}

// Baixa a inicial de texto digitado em caixa alta/titulo para caber
// no meio da frase ("PROTOCOLADA" -> "protocolada"), sem mexer em
// siglas curtas como AVC.
function sentenceCase(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  if (text === text.toUpperCase() && /[A-ZÁÉÍÓÚÂÊÔÃÕÇ]{4,}/.test(text)) {
    return text.toLowerCase();
  }
  return text.charAt(0).toLowerCase() + text.slice(1);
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
