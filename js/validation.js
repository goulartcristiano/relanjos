import { stripConformeRelatoPrefix } from "./report-utils.js?v=20260629-7";

const REQUIRED_FIELDS = [
  ["date", "Data da ocorrência"],
  ["dispatchTime", "Horário do acionamento"],
  ["victimName", "Nome da vítima"],
  ["driverRescuer", "Condutor/Socorrista"],
  ["rescuer", "Socorrista"]
];

export function validateReportData(data) {
  const errors = REQUIRED_FIELDS
    .filter(([field]) => !data[field]?.trim())
    .map(([field, label]) => ({ field, message: `${label} é obrigatório.` }));

  if (data.occurrenceType === "Outros" && !data.otherOccurrenceType.trim()) {
    errors.push({ field: "otherOccurrenceType", message: "Informe o tipo de ocorrência." });
  }
  if (data.startMode === "scene" && !data.location.trim()) {
    errors.push({ field: "location", message: "Informe o local da ocorrência." });
  }
  if (data.equipmentInvolved === "Sim" && !data.equipment.trim()) {
    errors.push({ field: "equipment", message: "Informe o equipamento envolvido." });
  }
  if (data.hasInjuries === "Sim" && !data.injuries.trim()) {
    errors.push({ field: "injuries", message: "Descreva as lesões encontradas ou selecione Não." });
  }
  if (data.hasClinicalNotes === "Sim" && !data.clinicalNotes.trim()) {
    errors.push({ field: "clinicalNotes", message: "Descreva as observações clínicas ou selecione Não." });
  }
  if (data.hasContinuousMeds === "Sim" && !data.continuousMeds.trim()) {
    errors.push({ field: "continuousMeds", message: "Informe os medicamentos de uso contínuo ou selecione Não." });
  }
  if (data.hasHistory === "Sim" && !data.history.trim()) {
    errors.push({ field: "history", message: "Informe o histórico ou selecione Não." });
  }
  if (data.hasAllergies === "Sim" && !data.allergies.trim()) {
    errors.push({ field: "allergies", message: "Informe a alergia ou selecione Não." });
  }
  if (data.manualDescription === "Sim" && !stripConformeRelatoPrefix(data.simpleDescription).trim()) {
    errors.push({ field: "simpleDescription", message: "Preencha a descrição manual ou selecione Não." });
  }
  if (data.victimSituation === "Outros" && !data.otherVictimSituation.trim()) {
    errors.push({ field: "otherVictimSituation", message: "Informe a situação da vítima." });
  }
  if (data.actions.includes("Outro") && !data.otherActions.trim()) {
    errors.push({ field: "otherActions", message: "Informe a outra conduta realizada." });
  }
  if (data.destination === "hospital") {
    if (!data.hospital.trim()) errors.push({ field: "hospital", message: "Informe o hospital de destino." });
    if (!data.receiverName.trim()) errors.push({ field: "receiverName", message: "Informe quem recebeu a vítima." });
    if (!data.receiverRegistry.trim()) errors.push({ field: "receiverRegistry", message: "Informe o registro profissional." });
  }
  if (data.destination === "other" && !data.otherDestination.trim()) {
    errors.push({ field: "otherDestination", message: "Informe o destino após o APH." });
  }

  return [...errors, ...validateTimeline(data)];
}

export function validateTimeline(data) {
  const events = [
    { field: "dispatchTime", label: "Hora do acionamento", value: data.dispatchTime }
  ];

  if (data.startMode === "scene") {
    events.push({ field: "arrivalSceneTime", label: "Chegada à ocorrência", value: data.arrivalSceneTime });
  }
  if (data.destination === "hospital") {
    events.push(
      { field: "hospitalDepartureTime", label: "Deslocamento ao hospital", value: data.hospitalDepartureTime },
      { field: "hospitalArrivalTime", label: "Chegada ao hospital", value: data.hospitalArrivalTime }
    );
  }
  events.push(
    { field: "finishTime", label: "Término da ocorrência", value: data.finishTime },
    { field: "baseArrivalTime", label: "Chegada na base", value: data.baseArrivalTime }
  );

  const filledEvents = events.filter((event) => event.value);
  const errors = [];
  let previous = null;
  let dayOffset = 0;

  for (const event of filledEvents) {
    const minutes = toMinutes(event.value);
    if (previous && minutes < previous.clockMinutes) {
      const backwardsMinutes = previous.clockMinutes - minutes;
      if (backwardsMinutes >= 12 * 60) {
        dayOffset += 24 * 60;
      } else {
        errors.push({
          field: event.field,
          message: `${event.label} não pode ser anterior a ${previous.label}.`
        });
      }
    }

    const absoluteMinutes = minutes + dayOffset;
    if (previous && absoluteMinutes < previous.absoluteMinutes && !errors.some((error) => error.field === event.field)) {
      errors.push({
        field: event.field,
        message: `${event.label} não pode ser anterior a ${previous.label}.`
      });
    }
    previous = { ...event, clockMinutes: minutes, absoluteMinutes };
  }

  return errors;
}

function toMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}
