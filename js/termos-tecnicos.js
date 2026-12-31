// Dicionario de termos tecnicos do relatorio APH.
// O socorrista digita o termo comum; no relatorio sai o termo tecnico.
// Vale para os campos escritos pela equipe (queixa, lesoes, observacoes,
// estado geral, historico, medicamentos, alergia, outras condutas).
// NAO vale para o relato da vitima (descricao manual), que fica como ela
// informou, nem para nomes proprios (vitima, hospital, empresa...).
//
// Regras de troca:
// - so palavra inteira (fronteira de palavra), com ou sem acento, maiuscula
//   ou minuscula;
// - preserva a caixa: "Dor" -> "Algia", "DOR" -> "ALGIA", "dor" -> "algia";
// - termo composto ganha do simples ("dor de cabeca" antes de "dor").
// Para adicionar termo novo: uma linha [comum, tecnico] na lista.

const TERMOS = [
  // compostos primeiro (ganham dos simples)
  ["dor de cabeça", "cefaleia"],
  ["dor de cabeca", "cefaleia"],
  ["dor no peito", "dor torácica"],
  ["dor nas costas", "dorsalgia"],
  ["dor lombar", "lombalgia"],
  ["dor abdominal", "dor abdominal"],
  ["falta de ar", "dispneia"],
  ["pressão alta", "hipertensão"],
  ["pressao alta", "hipertensão"],
  ["pressão baixa", "hipotensão"],
  ["pressao baixa", "hipotensão"],
  ["batimento acelerado", "taquicardia"],
  ["coração acelerado", "taquicardia"],
  ["coracao acelerado", "taquicardia"],
  ["coração lento", "bradicardia"],
  ["coracao lento", "bradicardia"],
  // simples
  ["dor", "algia"],
  ["dores", "algias"],
  ["vômito", "êmese"],
  ["vomito", "êmese"],
  ["vômitos", "êmeses"],
  ["vomitos", "êmeses"],
  ["vomitou", "apresentou êmese"],
  ["desmaio", "síncope"],
  ["desmaios", "síncopes"],
  ["desmaiou", "apresentou síncope"],
  ["enjoo", "náusea"],
  ["enjoos", "náuseas"],
  ["tontura", "vertigem"],
  ["tonturas", "vertigens"],
  ["suor", "sudorese"],
  ["suando", "com sudorese"],
  ["inchaço", "edema"],
  ["inchaco", "edema"],
  ["inchado", "edemaciado"],
  ["inchada", "edemaciada"],
  ["vermelhidão", "hiperemia"],
  ["vermelhidao", "hiperemia"],
  ["vermelho", "hiperemiado"],
  ["vermelha", "hiperemiada"],
  ["roxo", "equimose"],
  ["roxos", "equimoses"],
  ["mancha roxa", "equimose"],
  ["arranhão", "escoriação"],
  ["arranhao", "escoriação"],
  ["arranhões", "escoriações"],
  ["arranhoes", "escoriações"],
  ["ralado", "escoriação"],
  ["corte", "ferimento cortante"],
  ["cortes", "ferimentos cortantes"],
  ["sangramento", "sangramento"],
  ["sangrando", "sangrando"],
  ["queimadura", "queimadura"],
  ["febre", "hipertermia"],
  ["calafrio", "calafrios"],
  ["calafrios", "calafrios"],
  ["convulsão", "crise convulsiva"],
  ["convulsao", "crise convulsiva"],
  ["convulsões", "crises convulsivas"],
  ["convulsoes", "crises convulsivas"],
  ["formigamento", "parestesia"],
  ["dormência", "parestesia"],
  ["dormencia", "parestesia"],
  ["fraqueza", "astenia"],
  ["cansaço", "fadiga"],
  ["cansaco", "fadiga"],
  ["chiado", "sibilo"],
  ["chiados", "sibilos"],
  ["tosse", "tosse"],
  ["espirro", "espirro"],
  ["coceira", "prurido"],
  ["bolha", "flictena"],
  ["bolhas", "flictenas"],
  ["pus", "secreção purulenta"],
  ["amarelado", "ictérico"],
  ["amarelada", "ictérica"],
  ["pálido", "hipocorado"],
  ["palido", "hipocorado"],
  ["pálida", "hipocorada"],
  ["palida", "hipocorada"],
  ["gelado", "com extremidades frias"],
  ["gelada", "com extremidades frias"],
  ["confuso", "confuso"],
  ["confusa", "confusa"],
  ["sonolento", "sonolento"],
  ["sonolenta", "sonolenta"],
  ["inconsciente", "inconsciente"],
  ["acordado", "consciente"],
  ["acordada", "consciente"],
  ["diabetes", "diabetes mellitus"],
  ["açúcar alto", "hiperglicemia"],
  ["acucar alto", "hiperglicemia"],
  ["açúcar baixo", "hipoglicemia"],
  ["acucar baixo", "hipoglicemia"],
  // hemorragias especificas (sangramento generico continua sangramento)
  ["sangramento no ouvido direito", "otorragia direita"],
  ["sangramento no ouvido esquerdo", "otorragia esquerda"],
  ["sangue no ouvido direito", "otorragia direita"],
  ["sangue no ouvido esquerdo", "otorragia esquerda"],
  ["sangramento pelo ouvido direito", "otorragia direita"],
  ["sangramento pelo ouvido esquerdo", "otorragia esquerda"],
  ["sangramento no ouvido", "otorragia"],
  ["sangue no ouvido", "otorragia"],
  ["sangramento pelo ouvido", "otorragia"],
  ["sangramento no nariz", "epistaxe"],
  ["sangue no nariz", "epistaxe"],
  ["sangramento pelo nariz", "epistaxe"],
  ["sangramento na boca", "estomatorragia"],
  ["sangue na boca", "estomatorragia"],
  ["sangue na urina", "hematúria"],
  ["sangramento na urina", "hematúria"],
  ["vômito com sangue", "hematêmese"],
  ["vomito com sangue", "hematêmese"],
  ["tosse com sangue", "hemoptise"],
  ["sangue nas fezes", "melena"],
  ["sangramento vaginal", "metrorragia"]
];

// Termos em que comum == tecnico ficam de fora da troca (so documentam
// que foram avaliados): dor abdominal, queimadura, tosse, espirro,
// calafrios, confuso/confusa, sonolento/sonolenta, inconsciente e
// sangramento (hemorragia soa grave demais para corte pequeno).
const TROCAS = TERMOS
  .filter(([comum, tecnico]) => comum !== tecnico)
  .sort((a, b) => b[0].length - a[0].length);

function escaparRegex(texto) {
  return texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function preservarCaixa(original, tecnico) {
  if (original === original.toUpperCase() && original !== original.toLowerCase()) {
    return tecnico.toUpperCase();
  }
  if (original[0] === original[0].toUpperCase()) {
    return tecnico[0].toUpperCase() + tecnico.slice(1);
  }
  return tecnico;
}

export function aplicarTermosTecnicos(texto) {
  // Cada troca vira um marcador temporario, para o texto ja convertido
  // nao ser reprocessado (ex.: "dor no peito" -> "dor toracica" nao pode
  // virar "algia toracica" na troca seguinte de "dor").
  const convertidos = [];
  let resultado = String(texto || "");
  for (const [comum, tecnico] of TROCAS) {
    const padrao = new RegExp(`(?<![\\p{L}])${escaparRegex(comum)}(?![\\p{L}])`, "giu");
    resultado = resultado.replace(padrao, (achado) => {
      convertidos.push(preservarCaixa(achado, tecnico));
      return `\u0001${convertidos.length - 1}\u0002`;
    });
  }
  return resultado.replace(/\u0001(\d+)\u0002/g, (_, indice) => convertidos[Number(indice)]);
}
