// Auditoria: cenarios extremos do relatorio APH. node testes/auditoria.mjs
import { buildLocalReport } from "../js/local-report.js";
import { validateReportData } from "../js/validation.js";
import { aplicarTermosTecnicos } from "../js/termos-tecnicos.js";

const base = {
  occurrenceType: "Caso Clínico", otherOccurrenceType: "", supportTo: "", date: "2026-12-31",
  dispatchTime: "08:10", location: "", equipmentInvolved: "Não", equipment: "",
  startMode: "base", arrivalSceneTime: "", victimName: "Fulano", sex: "Masculino",
  age: "35", birthDate: "1991-05-02", role: "Soldador", victimCompany: "Empresa X",
  manualDescription: "Não", simpleDescription: "", victimSituation: "Deambulando",
  otherVictimSituation: "", generalState: "LOC", chiefComplaint: "",
  hasInjuries: "Não", injuries: "", hasClinicalNotes: "Não", clinicalNotes: "",
  hasContinuousMeds: "Não", continuousMeds: "", hasHistory: "Não", history: "",
  hasAllergies: "Não", allergies: "", bp: "120x80", hr: "80", rr: "16",
  spo2: "98", hgt: "110", glasgow: "15",
  actions: ["Aferição dos sinais vitais", "Orientações à vítima"], otherActions: "",
  destination: "released", hospital: "", receiverName: "", receiverRole: "Médico",
  receiverRegistry: "", hospitalDepartureTime: "", hospitalArrivalTime: "",
  otherDestination: "", finishTime: "08:40", baseArrivalTime: "08:45",
  driverRescuer: "Cristiano", rescuer: "Colega", report: ""
};
const desc = (d) => buildLocalReport(d).split("*Descrição:*")[1].split(/\*Sinais Vitais:\*|\*Ação Imediata:\*/)[0].trim();
let falhas = 0;
const confere = (nome, cond, detalhe="") => { console.log(`${cond?"OK  ":"ERRO"} ${nome}${detalhe?" -> "+detalhe:""}`); if(!cond) falhas++; };

// 1. Formulario vazio (so padroes): nao pode quebrar nem gerar frase torta
const vazio = { ...base, victimName:"", age:"", birthDate:"", role:"", victimCompany:"",
  victimSituation:"", bp:"", hr:"", rr:"", spo2:"", hgt:"", glasgow:"",
  actions:[], date:"", dispatchTime:"", finishTime:"", baseArrivalTime:"", driverRescuer:"", rescuer:"" };
const tVazio = buildLocalReport(vazio);
confere("vazio gera texto", tVazio.length > 50);
confere("vazio: descricao coerente", desc(vazio).includes("LOC") && desc(vazio).includes("Nega alergia"), desc(vazio));
confere("vazio: validacao acusa obrigatorios", validateReportData(vazio).length >= 5,
  validateReportData(vazio).map(e=>e.field).join(","));

// 2. Destinos
for (const [dest, extra, trecho] of [
  ["hospital", {destination:"hospital",hospital:"Hospital de Imbituba",receiverName:"Maria",receiverRole:"Enfermeira",receiverRegistry:"12345",hospitalDepartureTime:"08:50",hospitalArrivalTime:"09:10"}, "conduzida ao hospital Hospital de Imbituba, sendo recebida por Enfermeira Maria, COREN 12345"],
  ["recusa", {destination:"refusal"}, "recusou encaminhamento"],
  ["liberada", {destination:"released"}, "permaneceu no local/base"],
  ["outro", {destination:"other",otherDestination:"encaminhada pela empresa"}, "encaminhada pela empresa"]
]) confere(`destino ${dest}`, desc({...base,...extra}).includes(trecho), desc({...base,...extra}).slice(-160));

// 3. Cena (deslocamento) x base
const cena = {...base, startMode:"scene", location:"Cais 2", arrivalSceneTime:"08:25"};
confere("cena: local no cabecalho", buildLocalReport(cena).includes("*Local:* Cais 2"));
confere("cena: J10 chegada", buildLocalReport(cena).includes("*J10-* 08:25hs Chegada ao Local"));
confere("base: sem J10 de cena", !buildLocalReport(base).includes("Chegada ao Local da Ocorrência"));

// 4. Linha do tempo virando meia-noite e erro de ordem
const meiaNoite = {...base, dispatchTime:"23:50", finishTime:"00:20", baseArrivalTime:"00:35"};
confere("meia-noite nao acusa erro", validateReportData(meiaNoite).length===0, JSON.stringify(validateReportData(meiaNoite)));
const ordemErrada = {...base, dispatchTime:"10:00", finishTime:"09:00"};
confere("ordem errada acusa", validateReportData(ordemErrada).some(e=>e.field==="finishTime"));

// 5. Sinais vitais com unidade ja digitada / formatos livres
const sv = buildLocalReport({...base, bp:"120x80mmHg", hr:"80 bpm", spo2:"98%", hgt:"110mg/dL"});
confere("unidade nao duplica", sv.includes("PA: 120x80mmHg") && sv.includes("FC: 80 bpm") && sv.includes("SpO₂: 98%") && sv.includes("HGT: 110mg/dL"),
  sv.split("*Sinais Vitais:*")[1].split("*Ação")[0].replace(/\n/g," | "));

// 6. Idade com e sem "anos"
confere("idade 35 -> 35 anos", buildLocalReport(base).includes("*Idade:* 35 anos"));
confere("idade '35 anos' nao duplica", buildLocalReport({...base,age:"35 anos"}).includes("*Idade:* 35 anos"));

// 7. Radios Sim sem preencher: validacao barra os 5
for (const [campo, extra] of [
  ["injuries",{hasInjuries:"Sim"}],["clinicalNotes",{hasClinicalNotes:"Sim"}],
  ["continuousMeds",{hasContinuousMeds:"Sim"}],["history",{hasHistory:"Sim"}],
  ["allergies",{hasAllergies:"Sim"}]
]) confere(`Sim sem texto barra (${campo})`, validateReportData({...base,...extra}).some(e=>e.field===campo));

// 8. Dicionario: armadilhas
const casos = [
  ["dor", "algia"], ["DOR", "ALGIA"], ["Dor", "Algia"],
  ["dormindo", "dormindo"], ["adorável", "adorável"],
  ["dor de cabeça forte", "cefaleia forte"],
  ["dor no peito e dor lombar", "dor torácica e lombalgia"],
  ["vomitou 2x", "apresentou êmese 2x"],
  ["sangramento", "sangramento"],
  ["sangramento no ouvido esquerdo", "otorragia esquerda"],
  ["cefaleia", "cefaleia"], ["LOC", "LOC"],
  ["pressao alta", "hipertensão"], ["inchaço", "edema"]
];
for (const [entrada, esperado] of casos)
  confere(`termo "${entrada}"`, aplicarTermosTecnicos(entrada)===esperado, aplicarTermosTecnicos(entrada));

// 9. Relato da vitima intocado mesmo com termos do dicionario
const relato = desc({...base, manualDescription:"Sim", simpleDescription:"sentiu dor e vomitou"});
confere("relato intocado", relato.includes("Conforme relato, sentiu dor e vomitou"), relato);

// 10. Equipamento envolvido
const equip = buildLocalReport({...base, equipmentInvolved:"Sim", equipment:"empilhadeira"});
confere("equipamento no cabecalho e descricao", equip.includes("*Equipamento envolvido:* empilhadeira") && equip.includes("Equipamento envolvido: empilhadeira"));

// 11. Tipo Outros e situacao Outros
confere("tipo Outros usa texto livre", buildLocalReport({...base,occurrenceType:"Outros",otherOccurrenceType:"Afogamento"}).includes("*Ocorrência:* Afogamento"));
confere("situacao Outros usa texto livre", desc({...base,victimSituation:"Outros",otherVictimSituation:"em pé, apoiado"}).includes("em pé, apoiado"));

// 12. Acoes: Outro livre + lista vazia
confere("outra conduta entra", buildLocalReport({...base,actions:["Outro"],otherActions:"tala improvisada"}).includes("tala improvisada;"));
const semAcoes = buildLocalReport({...base,actions:[]});
confere("sem condutas nao quebra", semAcoes.includes("*Ação Imediata:*"));

// 13. Texto com asterisco/quebra de linha digitado (WhatsApp)
const asterisco = desc({...base, chiefComplaint:"dor *forte*"});
console.log("INFO asterisco na queixa ->", asterisco.match(/apresentando[^.]*/)?.[0]);

console.log(falhas ? `\n${falhas} ERRO(S)` : "\nTUDO OK");

// 14. Datas futuras e linha do tempo J completa
import { validateDates } from "../js/validation.js";
const hoje = new Date(2026, 11, 31);
confere("data futura acusa", validateDates({...base, date:"01/01/2027"}, hoje).some(e=>e.field==="date"));
confere("data de hoje ok", validateDates({...base, date:"31/12/2026"}, hoje).length===0);
confere("DN futura acusa", validateDates({...base, birthDate:"01/01/2027"}, hoje).some(e=>e.field==="birthDate"));
confere("data invalida acusa", validateDates({...base, date:"31/02/2026"}, hoje).some(e=>e.field==="date"));
const jCompleto = {...base, startMode:"scene", location:"Cais", dispatchTime:"08:00",
  arrivalSceneTime:"08:10", destination:"hospital", hospital:"H", receiverName:"M",
  receiverRegistry:"1", hospitalDepartureTime:"08:30", hospitalArrivalTime:"08:50",
  finishTime:"09:10", baseArrivalTime:"09:30"};
confere("J completo em ordem ok", validateReportData(jCompleto).length===0, JSON.stringify(validateReportData(jCompleto)));
confere("chegada local antes do acionamento acusa",
  validateReportData({...jCompleto, arrivalSceneTime:"07:50"}).some(e=>e.field==="arrivalSceneTime"));
confere("chegada hospital antes do deslocamento acusa",
  validateReportData({...jCompleto, hospitalArrivalTime:"08:20"}).some(e=>e.field==="hospitalArrivalTime"));
confere("base antes do termino acusa",
  validateReportData({...jCompleto, baseArrivalTime:"09:00"}).some(e=>e.field==="baseArrivalTime"));
const recusa = {...base, destination:"refusal", dispatchTime:"08:00", finishTime:"08:30", baseArrivalTime:"08:45"};
confere("recusa sem J de hospital ok", validateReportData(recusa).length===0, JSON.stringify(validateReportData(recusa)));
// 15. Apoio a outra equipe, sem dados nem avaliacao da vitima
const apoio = {...base, occurrenceType:"Apoio", supportTo:"Bombeiros e Marinha",
  date:"2027-01-02", dispatchTime:"06:40", startMode:"scene", location:"Berço 4",
  arrivalSceneTime:"06:50", victimName:"", sex:"Não informado", age:"", birthDate:"",
  role:"", victimCompany:"", victimSituation:"Outros", otherVictimSituation:"PROTOCOLADA",
  generalState:"", chiefComplaint:"Suspeita de AVC", bp:"", hr:"", rr:"", spo2:"",
  hgt:"", glasgow:"", actions:["Outro"], otherActions:"Apoio na retirada da vítima",
  destination:"other", otherDestination:"Ambulância de Seguro do Cruzeiro",
  finishTime:"07:10", baseArrivalTime:"07:20"};
const tApoio = buildLocalReport(apoio);
confere("apoio sem dados da vitima valida", validateReportData(apoio).length===0,
  JSON.stringify(validateReportData(apoio)));
confere("apoio exige Apoio a", validateReportData({...apoio, supportTo:""}).some(e=>e.field==="supportTo"));
confere("apoio no cabecalho", tApoio.includes("*Ocorrência:* Apoio a Bombeiros e Marinha"));
confere("apoio sem cabecalho vazio da vitima", !tApoio.includes("*Nome:*") && !tApoio.includes("*Sexo:*"));
confere("apoio sem secao de sinais vitais vazia", !tApoio.includes("*Sinais Vitais:*"));
confere("apoio nao afirma LOC nem nega alergia", !desc(apoio).includes("LOC") && !desc(apoio).includes("Nega alergia"), desc(apoio));
confere("apoio descricao coerente", desc(apoio) ===
  "A equipe foi acionada para deslocamento até a ocorrência para prestar apoio a Bombeiros e Marinha. " +
  "Na chegada ao local, a vítima encontrava-se protocolada, apresentando suspeita de AVC. " +
  "Após o apoio, a vítima foi assumida pela ambulância de Seguro do Cruzeiro.", desc(apoio));
confere("apoio conduta livre entra", tApoio.includes("Apoio na retirada da vítima;"));
console.log("\n--- Relatorio de apoio (caso do cruzeiro) ---\n" + tApoio);
console.log(falhas ? `\n${falhas} ERRO(S) NO TOTAL` : "\nAUDITORIA COMPLETA OK");
