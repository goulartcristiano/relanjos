// Testes dos textos do relatorio APH com varias formas de preenchimento.
// Rodar: node testes/teste-textos.mjs
import { buildLocalReport } from "../js/local-report.js";

const base = {
  occurrenceType: "Trauma", otherOccurrenceType: "", supportTo: "", date: "2026-12-31",
  dispatchTime: "08:10", location: "", equipmentInvolved: "Não", equipment: "",
  startMode: "base", arrivalSceneTime: "", victimName: "Fulano de Tal",
  sex: "Masculino", age: "35", birthDate: "1991-05-02", role: "Soldador",
  victimCompany: "Empresa X", manualDescription: "Não", simpleDescription: "",
  victimSituation: "Deambulando", otherVictimSituation: "", generalState: "LOC",
  chiefComplaint: "", hasInjuries: "Não", injuries: "", hasClinicalNotes: "Não", clinicalNotes: "", continuousMeds: "",
  hasContinuousMeds: "Não", hasHistory: "Não", history: "", hasAllergies: "Não", allergies: "", bp: "120x80", hr: "80", rr: "16", spo2: "98", hgt: "110",
  glasgow: "15", actions: ["Aferição dos sinais vitais"], otherActions: "",
  destination: "released", hospital: "", receiverName: "", receiverRole: "Médico",
  receiverRegistry: "", hospitalDepartureTime: "", hospitalArrivalTime: "",
  otherDestination: "", finishTime: "08:40", baseArrivalTime: "08:45",
  driverRescuer: "Cristiano", rescuer: "Colega", report: ""
};

const casos = [
  ["1. Trauma completo, Sim nos dois radios", {
    hasInjuries: "Sim", hasClinicalNotes: "Sim",
    chiefComplaint: "dor no joelho direito",
    injuries: "escoriações no joelho direito e hematoma no antebraço",
    clinicalNotes: "Sem sinais de fratura. Mobilidade preservada",
    hasContinuousMeds: "Sim", continuousMeds: "Losartana 50mg", hasHistory: "Sim", history: "Hipertensão"
  }],
  ["2. Rascunho antigo com NAO escrito (sem radio Sim)", {
    chiefComplaint: "dor lombar", injuries: "NÃO", clinicalNotes: "Não"
  }],
  ["2b. Radio Sim mas escreveu 'nao tem' (trava segura)", {
    chiefComplaint: "dor lombar", hasInjuries: "Sim", injuries: "nao tem",
    hasClinicalNotes: "Sim", clinicalNotes: "nenhuma"
  }],
  ["3. Variacoes de nao: nao / Nao tem / nenhuma / sem lesoes / -", {
    injuries: "nao tem", clinicalNotes: "nenhuma"
  }],
  ["4. Caso clinico, lesoes Nao, observacao Sim", {
    occurrenceType: "Caso Clínico", chiefComplaint: "mal-estar e tontura",
    hasClinicalNotes: "Sim", clinicalNotes: "Pele fria e sudorese"
  }],
  ["5. Mal subito, tudo em branco na avaliacao", {
    occurrenceType: "Mal súbito", victimSituation: "Sentado"
  }],
  ["6. Relato manual + lesoes com ponto final", {
    manualDescription: "Sim", hasInjuries: "Sim", hasClinicalNotes: "Sim",
    simpleDescription: "Conforme relato, escorregou na escada e caiu sentado.",
    injuries: "dor à palpação na região lombar.",
    clinicalNotes: "Deambula com dificuldade"
  }],
  ["7. Estado geral livre + queixa vazia", {
    generalState: "Sonolento, responde a estímulos verbais", chiefComplaint: ""
  }],
  ["7b. Medicamentos/historico com NAO escrito (rascunho antigo)", {
    chiefComplaint: "dor no peito", continuousMeds: "NÃO", history: "nao tem"
  }],
  ["7c. Alergia Sim (dipirona) + sexo feminino", {
    sex: "Feminino", chiefComplaint: "dor de cabeça",
    hasAllergies: "Sim", allergies: "dipirona"
  }],
  ["7d. Termos tecnicos: queixa/lesoes/observacao trocam, relato NAO", {
    chiefComplaint: "dor de cabeça, enjoo e vomito",
    manualDescription: "Sim",
    simpleDescription: "relatou que sentiu dor forte e quase desmaiou",
    hasInjuries: "Sim", injuries: "arranhão no braço, inchaço e mancha roxa no joelho",
    hasClinicalNotes: "Sim", clinicalNotes: "Dor lombar e sangramento controlado",
    hasHistory: "Sim", history: "pressão alta e diabetes"
  }],
  ["7e. Termo ja tecnico nao muda / palavra dentro de outra nao troca", {
    chiefComplaint: "cefaleia e dispneia", hasClinicalNotes: "Sim",
    clinicalNotes: "Paciente dormindo, sem dor"
  }],
  ["7f. TCE com otorragia/epistaxe digitados por extenso", {
    occurrenceType: "Trauma", chiefComplaint: "dor de cabeça",
    hasInjuries: "Sim", injuries: "sangramento no ouvido direito e sangue no nariz",
    hasClinicalNotes: "Sim", clinicalNotes: "Suspeita de TCE, sangramento controlado"
  }],
  ["9. Apoio sem dados/avaliacao da vitima (caso do cruzeiro)", {
    occurrenceType: "Apoio", supportTo: "Bombeiros e Marinha",
    startMode: "scene", location: "Berço 4", arrivalSceneTime: "06:50",
    victimName: "", sex: "Não informado", age: "", birthDate: "", role: "", victimCompany: "",
    victimSituation: "Outros", otherVictimSituation: "PROTOCOLADA", generalState: "",
    chiefComplaint: "Suspeita de AVC",
    bp: "", hr: "", rr: "", spo2: "", hgt: "", glasgow: "",
    actions: ["Outro"], otherActions: "Apoio na retirada da vítima",
    destination: "other", otherDestination: "Ambulância de Seguro do Cruzeiro"
  }],
  ["8. Lesoes com maiuscula e observacao sem ponto", {
    hasInjuries: "Sim", hasClinicalNotes: "Sim", injuries: "Corte contuso de 3cm na mão esquerda",
    clinicalNotes: "Sangramento controlado com compressão"
  }]
];

for (const [nome, extra] of casos) {
  const texto = buildLocalReport({ ...base, ...extra });
  const descricao = texto.split("*Descrição:*")[1].split(/\*Sinais Vitais:\*|\*Ação Imediata:\*/)[0].trim();
  const cabecalho = nome.startsWith("7c") ? texto.split("*Descrição:*")[0].trim() + "\n" : "";
  console.log(`\n=== ${nome}\n${cabecalho}${descricao}`);
}
