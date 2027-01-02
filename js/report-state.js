// Estado inicial do formulario do Relatorio APH: os valores com que a
// tela abre (e para onde o "Limpar formulario" volta).
//
// Os padroes sao os do porto de Imbituba, pedidos pela equipe:
// - Tipo "Caso Clinico" (o mais comum), data de hoje, sexo "Nao
//   informado" (se esquecer de trocar, sai visivel no relatorio);
// - Estado geral "LOC" (clicar no campo apaga, sair vazio volta;
//   em "Apoio" pode ficar vazio, pois a vitima pode nao ter sido avaliada);
// - Radios Sim/Nao em "Nao" (campo fechado, frase fora do relatorio);
// - Condutas "Afericao dos sinais vitais" e "Orientacoes" marcadas.
//
// ATENCAO: os nomes dos campos (occurrenceType, victimName...) sao a
// chave de tudo: formulario (js/ui/form.js), gerador de texto
// (js/local-report.js), validacao (js/validation.js) e o rascunho
// salvo no aparelho. Renomear um campo exige trocar nos quatro lugares.

export function createInitialReportState() {
  const hoje = new Date();
  const dataHoje = [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, "0"),
    String(hoje.getDate()).padStart(2, "0")
  ].join("-");
  return {
    occurrenceType: "Caso Clínico",
    otherOccurrenceType: "",
    supportTo: "",
    date: dataHoje,
    dispatchTime: "",
    location: "",
    equipmentInvolved: "Não",
    equipment: "",
    startMode: "base",
    arrivalSceneTime: "",
    victimName: "",
    sex: "Não informado",
    age: "",
    birthDate: "",
    role: "",
    victimCompany: "",
    manualDescription: "Não",
    simpleDescription: "",
    victimSituation: "",
    otherVictimSituation: "",
    generalState: "LOC",
    chiefComplaint: "",
    hasInjuries: "Não",
    injuries: "",
    hasClinicalNotes: "Não",
    clinicalNotes: "",
    hasContinuousMeds: "Não",
    continuousMeds: "",
    hasHistory: "Não",
    history: "",
    hasAllergies: "Não",
    allergies: "",
    bp: "",
    hr: "",
    rr: "",
    spo2: "",
    hgt: "",
    glasgow: "",
    actions: ["Aferição dos sinais vitais", "Orientações à vítima"],
    otherActions: "",
    destination: "hospital",
    hospital: "",
    receiverName: "",
    receiverRole: "Médico",
    receiverRegistry: "",
    hospitalDepartureTime: "",
    hospitalArrivalTime: "",
    otherDestination: "",
    finishTime: "",
    baseArrivalTime: "",
    driverRescuer: "",
    rescuer: "",
    report: ""
  };
}

