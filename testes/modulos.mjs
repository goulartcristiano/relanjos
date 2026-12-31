// Confere que nenhuma funcao e chamada sem ser importada/definida nos
// modulos de js/app/ e no app.js. Nasceu de um bug real (31/12/2026):
// na refatoracao, getReportText ficou fora dos modulos e o botao
// "Gerar relatorio" quebrava em silencio no navegador, sem erro de
// sintaxe. Rodar: node testes/modulos.mjs
import { readFileSync, readdirSync } from "node:fs";

const arquivos = ["app.js", ...readdirSync("js/app").map((f) => `js/app/${f}`)];
const fontes = Object.fromEntries(arquivos.map((a) => [a, readFileSync(a, "utf8")]));

// Todas as funcoes exportadas pelos modulos de js/app/
const exportadas = new Set();
for (const fonte of Object.values(fontes)) {
  for (const m of fonte.matchAll(/^export (?:async )?function (\w+)/gm)) exportadas.add(m[1]);
}

let falhas = 0;
for (const [arquivo, fonte] of Object.entries(fontes)) {
  const importadas = new Set();
  for (const bloco of fonte.matchAll(/import \{([^}]*)\} from/g)) {
    bloco[1].split(",").forEach((n) => n.trim() && importadas.add(n.trim()));
  }
  const locais = new Set([...fonte.matchAll(/^(?:export )?(?:async )?function (\w+)/gm)].map((m) => m[1]));
  const chamadas = new Set([...fonte.matchAll(/(?<![\w.])([a-zA-Z]\w*)\(/g)].map((m) => m[1]));
  for (const nome of chamadas) {
    if (exportadas.has(nome) && !importadas.has(nome) && !locais.has(nome)) {
      console.log(`FALHA ${arquivo} chama ${nome}() sem importar`);
      falhas += 1;
    }
  }
}
console.log(falhas ? `\n${falhas} CHAMADA(S) SEM IMPORT` : "MODULOS OK: nenhuma chamada sem import");
process.exit(falhas ? 1 : 0);
