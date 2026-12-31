// Dados dos checklists VTR e Almoxarifado: categorias, itens,
// quantidades esperadas e como montar os textos de resumo/faltantes.
//
// Para adicionar ou tirar um item, mexa so nas listas deste arquivo.
// ATENCAO: mudar item/categoria muda a "assinatura" da estrutura e o
// rascunho salvo no aparelho e descartado (de proposito, para nao
// misturar checklist velho com novo). Ver js/storage.js.
function item(label, expected, expectedText = String(expected), options = {}) {
  return {
    id: slugify(label),
    label,
    expected,
    expectedText,
    reportThreshold: options.reportThreshold ?? expected,
    unitLabel: options.unitLabel || ""
  };
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const CHECKLIST_CATEGORIES = [
  {
    id: "bolsa-aph",
    label: "Bolsa APH",
    items: [
      item("Ambu adulto", 1, "01"),
      item("Ambu infantil", 1, "01"),
      item("Cânula de Guedel 00", 1, "01"),
      item("Cânula de Guedel 01", 1, "01"),
      item("Cânula de Guedel 02", 1, "01"),
      item("Cânula de Guedel 03", 1, "01"),
      item("Cânula de Guedel 04", 1, "01"),
      item("Cânula de Guedel 05", 1, "01"),
      item("Cateter nasal", 2, "02"),
      item("Manta aluminizada", 2, "02"),
      item("Bandagem triangular", 2, "02"),
      item("Atadura de 7 ou 10 cm", 6, "06"),
      item("Atadura de 15 ou 20 cm", 6, "06"),
      item("Gaze", 8, "08"),
      item("Tesoura ponta romba", 1, "01"),
      item("Esparadrapo", 1, "01"),
      item("Micropores", 1, "01"),
      item("Campo cirúrgico ou compressa algodoada", 5, "05"),
      item("Soro fisiológico 0,9% 100 ml", 5, "05"),
      item("Torniquete", 2, "02"),
      item("Gaze hemostática", 2, "02"),
      item("Selo de torax", 2,"02"),
      item("Bandagem Israelense", 2, "02")
    ]
  },
  {
    id: "bolsa-trauma",
    label: "Bolsa Trauma",
    items: [
      item("Tala aramada PP", 1, "01"),
      item("Tala aramada P", 1, "01"),
      item("Tala aramada M", 1, "01"),
      item("Tala aramada G", 1, "01"),
      item("Tala de papelão M", 5, "05"),
      item("Colar cervical regulável adulto", 2, "02"),
      item("Colar cervical regulável infantil", 1, "01")
    ]
  },
  {
    id: "bolsa-sinais-vitais",
    label: "Bolsa Sinais Vitais",
    items: [
      item("Esfigmomanômetro", 1, "01"),
      item("Estetoscópio", 1, "01"),
      item("Termômetro", 1, "01"),
      item("Glicosímetro", 1, "01"),
      item("Tubo de fita HGT", 2, "02"),
      item("Lanceta", 20, "20"),
      item("Algodão", 1, "01"),
      item("Oxímetro", 1, "01"),
      item("Lanterna de pupila", 1, "01")
    ]
  },
  {
    id: "armario-salao",
    label: "Armario do Salão",
    items: [
      item("Cilindro O2 portátil com máscara de Hudson", 150, "150 bar", { reportThreshold: 100, unitLabel: "bar" }),
      item("Cilindro O2 grande com máscara de Hudson", 150, "150 bar", { reportThreshold: 100, unitLabel: "bar" }),
      item("Tripé Resgate", 1, "01"),
      item("Maca", 2, "02"),
      item("Tira-aranha", 2, "02"),
      item("Base de cabeça completa", 2, "02"),
      item("Coxim (Bloco) de cabeça", 4, "04"),
      item("Ambu adulto", 1, "01"),
      item("Ambu infantil", 1, "01"),
      item("Cânula de Guedel 00", 1, "01"),
      item("Cânula de Guedel 01", 1, "01"),
      item("Cânula de Guedel 02", 1, "01"),
      item("Cânula de Guedel 03", 1, "01"),
      item("Cânula de Guedel 04", 1, "01"),
      item("Cânula de Guedel 05", 1, "01"),
      item("Cateter nasal", 2, "02"),
      item("Atadura de 7 ou 10 cm", 8, "08"),
      item("Atadura de 15 ou 20 cm", 8, "08"),
      item("Gaze", 8, "08"),
      item("Campo cirúrgico ou compressa algodoada", 8, "08"),
      item("Soro fisiológico 0,9% 100 ml", 6, "06"),
      item("Esparadrapo", 1, "01"),
      item("Micropores", 1, "01"),
      item("Manta aluminizada", 2, "02"),
      item("Torniquete", 1, "01"),
      item("Tesoura ponta romba", 1, "01"),
      item("Gaze hemostática", 2, "02"),
      item("Bandagem Israelense", 2, "02"),
      item("Bandagem triangular", 3, "03"),
      item("Kit Parto", 1, "01"),
      item("Caixa de luva P", 1, "01"),
      item("Caixa de luva M", 1, "01"),
      item("Caixa de luva G", 1, "01"),
      item("Caixa de máscara", 1, "01"),
      item("Máscara de Hudson", 1, "01"),
      item("Máscara de Hudson Infantil", 1, "01"),
      item("Extensor O2", 2, "02"),
      item("Esfigmomanômetro", 1, "01"),
      item("Estetoscópio", 1, "01"),
      item("Oxímetro", 1, "01"),
      item("Termômetro", 1, "01"),
      item("Lanterna de pupila", 1, "01"),
      item("Máscara N95", 4, "04"),
      item("Colar cervical regulável adulto", 2, "02"),
      item("Colar cervical regulável infantil", 1, "01"),
      item("Tala de papelão M", 10, "10"),
      item("Tala aramada", 2, "02"),
      item("Kit 6 talas moldaveis", 1, "01"),
      item("Cobertor de tecido", 1, "01"),
      item("Lençóis descartáveis", 10, "10"),
      item("Ked", 1, "01"),
      item("Kit START (lonas + identificadores)", 1, "01"),
      item("Saco de lixo hospitalar 30lt", 10, "10"),
      item("Saco de lixo comum 30lt", 1, "01 rolo"),
      item("Perflex", 1, "01 rolo"),
      item("DEA", 1, "01"),
      item("Pás do DEA adulto", 1, "01"),
      item("Sacola de cordas", 3, "03"),
      item("Protetor de curvo canto vivo", 1, "01"),
      item("Maleta de salvamento em altura", 1, "01"),
      item("Cones de Trânsito", 5, "05"),
      item("Balde", 1, "01"),
      item("Shampoo da vtr", 1, "01"),
      item("Álcool 70%", 1, "01"),
      item("Água sanitária", 1, "01")
    ]
  },
  {
    id: "cabine",
    label: "Cabine",
    items: [
      item("Caixa de máscara", 1, "01"),
      item("Caixa de luva P", 1, "01"),
      item("Caixa de luva M", 1, "01"),
      item("Caixa de luva G", 1, "01"),
      item("Bloco ficha de ocorrência", 1, "01"),
      item("Borrifador de álcool", 2, "02")
    ]
  }
];

export const ALMOX_CHECKLIST_CATEGORIES = [
  {
    id: "almoxarifado",
    label: "Almoxarifado",
    items: [
      item("Caixa de luva P", 2, "02"),
      item("Caixa de luva M", 3, "03"),
      item("Caixa de luva G", 3, "03"),
      item("Caixa de máscara", 3, "03"),
      item("Algodão", 1, "01"),
      item("Ambu adulto", 1, "01"),
      item("Ambu infantil", 1, "01"),
      item("Colar cervical regulável adulto", 4, "04"),
      item("Colar cervical regulável infantil", 2, "02"),
      item("Kit Parto", 1, "01"),
      item("Máscara N95", 4, "04"),
      item("Esfigmomanômetro", 1, "01"),
      item("Estetoscópio", 1, "01"),
      item("Bloco de ficha", 10, "10"),
      item("Ficha de bafometro", 10, "10"),
      item("Teste reagente de bafometro", 5, "05"),
      item("Torniquete", 2, "02"),
      item("Gaze hemostática", 2, "02"),
      item("Bandagem Israelense", 2, "02"),
      item("Selo de torax", 2,"02"),
      item("Tesoura ponta romba", 2, "02"),
      item("Oxímetro", 2, "02"),
      item("Pás do DEA Adulto", 1, "01"),
      item("Lanterna de pupila", 1, "01"),
      item("Tubo de fita HGT", 2, "02"),
      item("Lanceta", 50, "50"),
      item("Esparadrapo", 2, "02"),
      item("Micropores", 2, "02"),
      item("Adaptador Fluxometro O²", 2, "02"),
      item("Cânula de Guedel 00 à 05", 5, "05"),
      item("Cateter nasal", 5, "05"),
      item("Bandagem triangular", 2, "02"),
      item("Manta aluminizada", 6, "06"),
      item("Máscara de Hudson", 2, "02"),
      item("Extensor O2", 2, "02"),
      item("Gaze", 15, "15"),
      item("Campo cirúrgico ou compressa algodoada", 15, "15"),
      item("Atadura de 7 ou 10 cm", 20, "20"),
      item("Atadura de 15 ou 20 cm", 20, "20"),
      item("Soro fisiológico 0,9% 100 ml", 10, "10"),
      item("Tala de papelão M", 20, "20"),
      item("Tala aramada", 10, "10"),
      item("Lençóis descartáveis", 30, "30"),
      item("Álcool 70%", 30, "30"),
      item("Balde", 1, "01"),
      item("Perflex", 1, "01 rolo"),
      item("Esponja", 4, "04"),
      item("Saco de lixo hospitalar 30lt", 30, "30"),
      item("Saco de lixo comum 30lt", 2, "02 rolo"),
      item("Shampoo da vtr", 5, "5 lt"),
      item("Água sanitária", 5, "5 lt"),
      item("Água desinfetante", 5, "5 lt"),
      item("Cobertor de tecido", 1, "01"),
      item("Borrifador de álcool", 2, "02"),
      item("Maca rígida", 2, "02"),
      item("Maca Cesto", 1, "01"),
      item("Tira-aranha", 2, "02"),
      item("Base de cabeça completa", 2, "02"),
      item("Escada retrátil", 1, "01"),
      item("Vassoura", 2, "02"),
      item("Vassoura da VTR", 1, "01")
    ]
  }
];

export const CHECKLIST_PROFILES = {
  vtr: {
    title: "Checklist APH - VTR",
    panelTitle: "Checklist VTR",
    subtitle: "Confira os itens por categoria e gere o relatório de faltantes.",
    detailLabel: "Observação",
    detailButtonLabel: "Add observação",
    detailInputType: "textarea",
    reportHeading: "Itens faltantes identificados:",
    emptyMessage: "Nenhum item faltante ou observação registrada no checklist.",
    categories: CHECKLIST_CATEGORIES,
    // Mostra o botão "Avançar" no fim de cada categoria: só deixa passar
    // para a próxima quando todos os itens estão marcados com V ou X.
    sequentialNavigation: true
  },
  almox: {
    title: "Checklist Almoxarifado",
    panelTitle: "Checklist Almoxarifado",
    subtitle: "Confira os itens e registre a validade mais próxima.",
    detailLabel: "Validade mais próxima",
    detailButtonLabel: "Add validade",
    detailInputType: "date",
    reportHeading: "Itens faltantes e validades identificadas:",
    emptyMessage: "Nenhum item faltante ou validade registrada no checklist.",
    categories: ALMOX_CHECKLIST_CATEGORIES,
    // Igual ao VTR: botão "Avançar" no fim do checklist, só passa para
    // a aba Relatorio quando todos os itens estão marcados com V ou X.
    sequentialNavigation: true
  }
};

export function buildChecklistSignature(categories = CHECKLIST_CATEGORIES) {
  return JSON.stringify(categories.map((category) => ({
    id: category.id,
    label: category.label,
    items: (category.items || []).map((entry) => ({
      id: entry.id,
      label: entry.label,
      expected: entry.expected,
      expectedText: entry.expectedText,
      reportThreshold: entry.reportThreshold,
      unitLabel: entry.unitLabel || ""
    }))
  })));
}

export function createInitialChecklistState(categories = CHECKLIST_CATEGORIES) {
  return normalizeChecklistState({
    activeCategory: categories[0]?.id || "",
    categories: categories.map((category) => ({
      ...category,
      items: category.items.map((entry) => createChecklistItem(entry, {}, category.id))
    })),
    report: "",
    structureSignature: buildChecklistSignature(categories)
  }, categories);
}

export function normalizeChecklistState(state, categories = CHECKLIST_CATEGORIES) {
  const sourceCategories = state.categories?.length ? state.categories : categories;
  return {
    activeCategory: state.activeCategory || categories[0]?.id || "",
    categories: categories.map((category, index) => {
      const sourceCategory = sourceCategories.find((entry) => entry.id === category.id) || sourceCategories[index] || category;
      const sourceItems = sourceCategory.items?.length ? sourceCategory.items : category.items;
      return {
        ...category,
        ...sourceCategory,
        items: category.items.map((entry, entryIndex) => {
          const sourceItem = sourceItems.find((candidate) => candidate.label === entry.label) || sourceItems[entryIndex] || {};
          return createChecklistItem(entry, sourceItem, category.id);
        })
      };
    }),
    report: state.report || "",
    structureSignature: buildChecklistSignature(categories)
  };
}

export function syncChecklistFromForm(state, formData, categories = CHECKLIST_CATEGORIES) {
  const next = normalizeChecklistState(state, categories);
  next.categories = next.categories.map((category) => ({
    ...category,
    items: category.items.map((entry) => {
      const status = formData.get(`status_${entry.id}`) || "";
      let found = formData.get(`found_${entry.id}`) || String(entry.expected);
      const observation = normalizeObservation(formData.get(`observation_${entry.id}`) || entry.observation || "");
      const extraObservation = normalizeObservation(formData.get(`extra_observation_${entry.id}`) || entry.extraObservation || "");

      if (status === "missing") {
        found = "0";
      } else if (status === "has") {
        const current = toNumber(found);
        const previous = toNumber(entry.found);
        if (entry.status !== "has" && current === 0) {
          found = String(entry.expected);
        } else if (!found && previous > 0) {
          found = String(previous);
        }
      }

      return {
        ...entry,
        found,
        observation,
        extraObservation,
        status,
        ok: status === "has",
        missing: status === "missing"
      };
    })
  }));
  return next;
}

export function buildMissingItemsReport(state, profile = CHECKLIST_PROFILES.vtr) {
  const lines = [`*${profile.title}*`, ""];
  const relevantByCategory = [];

  for (const category of state.categories || []) {
    const relevant = category.items
      .map((entry) => {
        const found = toNumber(entry.found);
        const reportThreshold = entry.reportThreshold ?? entry.expected;
        const missingQty = Math.max(reportThreshold - found, 0);
        const observation = normalizeObservation(entry.observation || "");
        const extraObservation = normalizeObservation(entry.extraObservation || "");
        if (missingQty <= 0 && !observation && !extraObservation) return null;
        return {
          label: entry.label,
          found,
          missingQty,
          reportThreshold,
          unitLabel: entry.unitLabel || "",
          observation,
          extraObservation
        };
      })
      .filter(Boolean);

    if (relevant.length) relevantByCategory.push({ label: category.label, items: relevant });
  }

  if (!relevantByCategory.length) {
    return [`*${profile.title}*`, "", profile.emptyMessage].join("\n");
  }

  lines.push(profile.reportHeading || "Itens faltantes identificados:");
  lines.push("");
  for (const category of relevantByCategory) {
    lines.push(`*${category.label}*`);
    for (const item of category.items) {
      if (item.missingQty > 0) {
        const phrase = toNumber(item.found) > 0
          ? `Temos apenas ${toNumber(item.found)}${item.unitLabel ? ` ${item.unitLabel}` : ""}`
          : "Não temos";
        lines.push(`- ${item.label}: ${phrase}`);
      } else {
        lines.push(`- ${item.label}:`);
      }
      if (item.observation) {
        lines.push(`--${profile.detailLabel}: ${item.observation}`);
      }
      if (item.extraObservation) {
        lines.push(`--Observação: ${item.extraObservation}`);
      }
    }
    lines.push("");
  }

  return lines.join("\n").trim();
}

export function buildChecklistSummary(state, profile = CHECKLIST_PROFILES.vtr) {
  return buildMissingItemsReport(state, profile);
}

function createChecklistItem(template, source = {}, namespace = "") {
  const expected = template.expected ?? source.expected ?? 0;
  return {
    id: namespace ? `${namespace}__${template.id}` : template.id,
    label: template.label,
    expected,
    expectedText: template.expectedText || String(expected),
    reportThreshold: template.reportThreshold ?? source.reportThreshold ?? expected,
    unitLabel: template.unitLabel || source.unitLabel || "",
    found: String(source.found ?? expected),
    observation: normalizeObservation(source.observation || ""),
    extraObservation: normalizeObservation(source.extraObservation || ""),
    status: source.status || "",
    ok: Boolean(source.ok),
    missing: Boolean(source.missing)
  };
}

function toNumber(value) {
  const parsed = Number(String(value).replace(",", "."));
  return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0;
}

function padQty(value) {
  return String(value).padStart(2, "0");
}

function normalizeObservation(value) {
  return String(value || "").trim().replace(/\s+/g, " ");
}
