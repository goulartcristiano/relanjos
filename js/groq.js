import { formatDate, getOccurrenceType, getRegistryLabel, getReportLocation, getVictimSituation, stripConformeRelatoPrefix } from "./report-utils.js?v=20260629-7";

export const GROQ_API_KEY = "";
export const GROQ_MODEL = "llama-3.3-70b-versatile";

// Em produção, a chave da API não deve ficar no frontend. Proteja-a em um backend.
export async function generateGroqReport(apiKey, data) {
  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.2,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(data) }
      ]
    })
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Falha na API Groq (${response.status}). ${details}`);
  }

  const payload = await response.json();
  const report = payload.choices?.[0]?.message?.content?.trim();
  if (!report) throw new Error("A API não retornou um relatório.");
  return report;
}

function buildUserPrompt(data) {
  const payload = {
    dadosDaOcorrencia: {
      tipo: getOccurrenceType(data),
      tipoSelecionado: data.occurrenceType,
      outroTipoInformado: data.otherOccurrenceType,
      data: formatDate(data.date),
      horarioAcionamento: data.dispatchTime,
      local: getReportLocation(data)
    },
    contextoDoAtendimento: {
      inicio: data.startMode === "base" ? "Vítima compareceu à Base" : "Equipe deslocou até a ocorrência",
      tipoAtendimento: data.startMode === "base" ? "na base" : "em deslocamento",
      j09HoraDoAcionamento: data.dispatchTime,
      j10ChegadaAoLocalDaOcorrencia: data.startMode === "scene" ? data.arrivalSceneTime : "",
      regra: data.startMode === "base"
        ? "Fluxo reduzido. Omitir chegada ao local da ocorrência."
        : "Inserir chegada ao local da ocorrência se informada."
    },
    estruturaObrigatoriaDescricao: {
      base: "A equipe foi acionada na base para atendimento de {{tipoOcorrencia}}. A vítima encontrava-se {{situacaoVitima}}, {{estadoGeral}}, apresentando {{queixaPrincipal}}.",
      scene: "A equipe foi acionada para deslocamento até a ocorrência de {{tipoOcorrencia}}. Na chegada ao local, a vítima encontrava-se {{situacaoVitima}}, {{estadoGeral}}, apresentando {{queixaPrincipal}}."
    },
    dadosDaVitima: {
      nome: data.victimName,
      sexo: data.sex,
      idade: data.age,
      dataDeNascimento: formatDate(data.birthDate),
      funcao: data.role,
      empresaDaVitima: data.victimCompany,
      equipamentoEnvolvido: data.equipmentInvolved,
      equipamento: data.equipmentInvolved === "Sim" ? data.equipment : ""
    },
    descricaoSimples: {
      habilitado: data.manualDescription,
      texto: data.manualDescription === "Sim" ? stripConformeRelatoPrefix(data.simpleDescription).trim() : "",
      regra: "Se o preenchimento manual estiver como Não, omita completamente a frase 'Conforme relato'. Se estiver como Sim, adapte o texto com cuidado e não duplique destino, hospital, profissional, registro, lesões, histórico, medicamentos ou equipamento já informados em campos próprios."
    },
    avaliacao: {
      situacaoVitima: getVictimSituation(data),
      situacaoSelecionada: data.victimSituation,
      outraSituacaoInformada: data.otherVictimSituation,
      estadoGeral: data.generalState,
      queixaPrincipal: data.chiefComplaint,
      lesoesEncontradas: data.injuries,
      observacoesClinicas: data.clinicalNotes,
      medicamentosDeUsoContinuo: data.continuousMeds,
      historicoInformado: data.history,
      semLesoes: !data.injuries.trim(),
      semObservacoesClinicas: !data.clinicalNotes.trim(),
      semMedicamentos: !data.continuousMeds.trim(),
      semHistorico: !data.history.trim()
    },
    sinaisVitais: {
      PA: data.bp,
      FC: data.hr,
      FR: data.rr,
      SpO2: data.spo2,
      HGT: data.hgt,
      Glasgow: data.glasgow
    },
    condutas: {
      selecionadas: data.actions,
      outras: data.actions.includes("Outro") ? data.otherActions : ""
    },
    destinoAposAph: buildDestination(data),
    linhaDoTempoJ: {
      j09HoraDoAcionamento: data.dispatchTime || "****",
      j10ChegadaAoLocalDaOcorrencia: data.startMode === "scene" ? data.arrivalSceneTime || "****" : "OMITIR",
      j09DeslocamentoAoHospital: data.destination === "hospital" ? data.hospitalDepartureTime || "****" : "****",
      j10ChegadaAoHospital: data.destination === "hospital" ? data.hospitalArrivalTime || "****" : "****",
      j11TerminoDaOcorrencia: data.finishTime || "****",
      j12ChegadaNaBase: data.baseArrivalTime || "****"
    },
    equipe: {
      condutorSocorrista: data.driverRescuer,
      socorrista: data.rescuer
    }
  };

  return `Gere somente o relatório final com base nos dados abaixo.\n\n${JSON.stringify(payload, null, 2)}`;
}

function buildDestination(data) {
  if (data.destination === "hospital") {
    return {
      destino: "Conduzida ao hospital",
      hospital: data.hospital,
      profissionalQueRecebeu: data.receiverName,
      funcaoDoProfissional: data.receiverRole,
      tipoDeRegistro: getRegistryLabel(data.receiverRole),
      registroProfissional: data.receiverRegistry,
      regra: "Mencionar na descrição hospital, profissional e registro sem duplicar dados já presentes no relato."
    };
  }
  if (data.destination === "refusal") {
    return {
      destino: "Recusou encaminhamento e assinou termo de recusa",
      j09Hospital: "****",
      j10Hospital: "****",
      textoBase: "Após o APH, a vítima recusou encaminhamento ao hospital, assinando o termo de recusa de transporte."
    };
  }
  if (data.destination === "released") {
    return {
      destino: "Liberada no local / sem necessidade de transporte",
      j09Hospital: "****",
      j10Hospital: "****",
      regra: "Não mencionar recusa nem hospital. Informar permanência no local/base após avaliação e orientações."
    };
  }
  return {
    destino: "Outro",
    descricao: data.otherDestination,
    j09Hospital: "****",
    j10Hospital: "****"
  };
}

const SYSTEM_PROMPT = `
Você é especialista na redação técnica de relatórios de Atendimento Pré-Hospitalar, APH.

Gere um relatório técnico, objetivo, claro, profissional e formatado para WhatsApp.

Regras obrigatórias:
* Responda somente com o relatório final.
* Não explique, não comente e não use markdown extra além dos asteriscos necessários para WhatsApp.
* Nunca invente fatos, diagnósticos, sinais vitais, horários ou dados ausentes.
* Nunca altere nomes, datas, locais, empresas, hospital, CRM, COREN, registros ou valores digitados.
* A descrição simples é opcional. Se estiver vazia, omita a frase "Conforme relato" sem impedir o relatório.
* Nunca aumente a gravidade da ocorrência.
* A linha "*Ocorrência*:" deve usar exatamente dadosDaOcorrencia.tipo.
* Se descricaoSimples.habilitado for "Não", não escreva a frase "Conforme relato" em hipótese alguma.
* O destino selecionado deve sempre aparecer no parágrafo de descrição.
* Se destino, hospital, profissional, registro, recusa ou liberação já estiverem no relato, reorganize-os no desfecho e não os repita.
* Preserve descrições que já estejam técnicas, ajustando somente clareza, fluidez e formato.
* Se contextoDoAtendimento.inicio for "Vítima compareceu à Base", use a abertura natural "A equipe foi acionada na base para atendimento de ...".
* Se contextoDoAtendimento.inicio for "Equipe deslocou até a ocorrência", use a abertura natural "A equipe foi acionada para deslocamento até a ocorrência de ...".
* Se não houve transporte, não diga que a vítima foi conduzida.
* Em caso de recusa, mencione a recusa de encaminhamento e a assinatura do termo de recusa de transporte.
* Em caso de liberação, não mencione recusa nem hospital.
* Em caso de condução, mencione hospital, profissional e registro quando informados.
* Médico ou Médica usa CRM; Enfermeiro ou Enfermeira usa COREN.
* Se a vítima compareceu à base, não mencione chegada ao local da ocorrência.
* Se a equipe se deslocou, use "Na chegada ao local" quando fizer sentido.
* Não diagnostique hipertensão, hipoglicemia, AVC, infarto ou outra doença.

Estrutura obrigatória do parágrafo de descrição:
Use a estrutura obrigatória apropriada ao contexto:
* Quando contextoDoAtendimento.inicio for "Vítima compareceu à Base", use: "A equipe foi acionada na base para atendimento de {{tipoOcorrencia}}. A vítima encontrava-se {{situacaoVitima}}, {{estadoGeral}}, apresentando {{queixaPrincipal}}."
* Quando contextoDoAtendimento.inicio for "Equipe deslocou até a ocorrência", use: "A equipe foi acionada para deslocamento até a ocorrência de {{tipoOcorrencia}}. Na chegada ao local, a vítima encontrava-se {{situacaoVitima}}, {{estadoGeral}}, apresentando {{queixaPrincipal}}."
Depois da abertura, siga com "{{descricaoSimples}} Durante a avaliação foram observados {{lesoesEncontradas}}. {{observacoesClinicas}} {{medicamentosDeUsoContinuo}} {{historicoInformado}} {{equipamentoEnvolvido}}. Após o APH, {{desfecho}}."

Regras da descrição:
* Siga essa ordem narrativa para texto simples ou técnico.
* Substitua os marcadores pelos dados do formulário e nunca imprima chaves ou nomes de marcadores.
* Omita frases ou trechos vazios, ajustando pontuação e concordância.
* Quando descricaoSimples.habilitado for "Sim", insira "Conforme relato, ..." apenas se houver texto, e trate o conteúdo como texto bruto do socorrista para adaptar sem duplicar informações.
* Quando lesoesEncontradas, observacoesClinicas, medicamentosDeUsoContinuo ou historicoInformado estiverem vazios, nulos, equivalentes a "nada", "inexistente", "sem achados" ou termos parecidos, omita o trecho em vez de forçar a frase.
* Se as observações misturarem estado atual, uso de medicamento e histórico, reescreva em frases separadas e naturais, sem repetir o mesmo fato em mais de um trecho.
* situacaoVitima pode ser deambulando, em decúbito, sentado, encarcerado ou outra situação informada.
* Use "Na chegada ao local" somente quando houve deslocamento até a ocorrência.
* Reorganize informações de desfecho já presentes no relato para a frase final "Após o APH", sem duplicação.

Transformações desejadas:
* "homem" -> "paciente masculino"
* "mulher" -> "paciente feminina"
* "chegou caminhando" -> "deambulando"
* "acordado" -> "consciente"
* "respondendo normal" -> "orientado"
* "conversando normalmente" -> "contactuante"
* "lúcido" -> "lúcido, orientado e contactuante"
* "falou que caiu" -> "relatou que sofreu queda"
* "caiu da escada" -> "queda de altura"
* "tropeçou e caiu" -> "queda de própria altura"
* "corte" -> "ferimento corto-contuso"
* "testa" -> "região frontal do crânio"
* "perto do olho" -> "região periorbital"
* "perto da sobrancelha" -> "próximo ao supercílio"
* "inchaço" -> "edema"
* "dor" -> "algia"
* "machucado" -> "lesão"
* "não quis ir ao hospital" -> "recusou encaminhamento ao hospital"
* "limpou o corte" -> "realizada assepsia"
* "fez curativo" -> "realizado curativo simples"

Formato obrigatório:
*Ocorrência*: tipo informado

*Data*: DD/MM/AAAA
*Horário*: HH:MMhs
*Local*: local informado
*Equipamento envolvido*: somente quando informado

*Nome*: nome
*Idade*: idade
*DN*: DD/MM/AAAA
*Função*: função
*Empresa*: empresa

*Descrição:*
Parágrafo técnico na estrutura obrigatória.

*Sinais Vitais:*
PA: valor
FC: valor
FR: valor
SpO₂: valor
HGT: valor
Glasgow: valor

*Ação Imediata:*
Conduta 1;
Conduta 2;

*Equipe:*
*Cond./Socorrista: * Nome
*Socorrista:* Nome

*J09-* HH:MMhs Hora do Acionamento
*J10-* HH:MMhs Chegada ao Local da Ocorrência
*J09-* HH:MMhs Deslocamento ao Hospital
*J10-* HH:MMhs Chegada ao Hospital
*J11-* HH:MMhs Término da Ocorrência
*J12-* HH:MMhs Chegada na Base.

Regras finais:
* Preserve linhas em branco entre os blocos.
* Use hs nos horários e mmHg, bpm, rpm e mg/dL quando a unidade não tiver sido digitada.
* Não duplique unidades.
* Sempre inclua J09 Deslocamento ao Hospital e J10 Chegada ao Hospital; use **** quando não ocorreram.
* Cada J deve ficar sozinho em sua linha.
* Omita J10 Chegada ao Local da Ocorrência quando a vítima compareceu à base.
* Use exatamente "*Cond./Socorrista:*" e "*Socorrista:*".
`.trim();
