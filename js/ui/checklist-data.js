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
      item("Colar cervical regulável adulto", 2, "02"),
      item("Colar cervical regulável infantil", 1, "01"),
      item("Tala de papelão M", 5, "05"),
      item("Atadura de 7 ou 10 cm", 6, "06"),
      item("Atadura de 15 ou 20 cm", 6, "06"),
      item("Gaze", 5, "05"),
      item("Campo cirúrgico ou compressa algodoada", 5, "05"),
      item("Soro fisiológico 0,9% 100 ml", 5, "05"),
      item("Torniquete", 2, "02"),
      item("Gaze hemostática", 2, "02"),
      item("Tesoura ponta romba", 1, "01"),
      item("Esparadrapo", 1, "01"),
      item("Micropores", 1, "01"),
      item("Manta aluminizada", 2, "02")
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
      item("Ambu adulto", 1, "01"),
      item("Ambu infantil", 1, "01"),
      item("Cânula de Guedel 00", 1, "01"),
      item("Cânula de Guedel 01", 1, "01"),
      item("Cânula de Guedel 02", 1, "01"),
      item("Cânula de Guedel 03", 1, "01"),
      item("Cânula de Guedel 04", 1, "01"),
      item("Cânula de Guedel 05", 1, "01"),
      item("Cateter nasal", 2, "02"),
      item("Colar cervical regulável adulto", 2, "02"),
      item("Colar cervical regulável infantil", 1, "01"),
      item("Tala de papelão M", 10, "10"),
      item("Atadura de 7 ou 10 cm", 8, "08"),
      item("Atadura de 15 ou 20 cm", 8, "08"),
      item("Gaze", 8, "08"),
      item("Campo cirúrgico ou compressa algodoada", 8, "08"),
      item("Soro fisiológico 0,9% 100 ml", 6, "06"),
      item("Torniquete", 1, "01"),
      item("Gaze hemostática", 2, "02"),
      item("Tala aramada", 2, "02"),
      item("Esparadrapo", 1, "01"),
      item("Micropores", 1, "01"),
      item("Manta aluminizada", 2, "02"),
      item("Kit Parto", 1, "01"),
      item("Caixa de luva P", 1, "01"),
      item("Caixa de luva M", 1, "01"),
      item("Caixa de luva G", 1, "01"),
      item("Caixa de máscara", 1, "01"),
      item("Máscara de Hudson", 1, "01"),
      item("Máscara N95", 4, "04"),
      item("Extensor O2", 2, "02"),
      item("Cobertor de tecido", 1, "01"),
      item("DEA", 1, "01"),
      item("Pás do DEA adulto", 1, "01"),
      item("Esfigmomanômetro", 1, "01"),
      item("Estetoscópio", 1, "01"),
      item("Oxímetro", 1, "01"),
      item("Saco de lixo hospitalar 30lt", 10, "10"),
      item("Saco de lixo comum 30lt", 1, "01 rolo"),
      item("Lençóis descartáveis", 10, "10"),
      item("Ked", 1, "01"),
      item("Maca", 2, "02"),
      item("Tira-aranha", 2, "02"),
      item("Base de cabeça completa", 2, "02"),
      item("Balde", 1, "01"),
      item("Shampoo da vtr", 1, "01"),
      item("Álcool 70%", 1, "01"),
      item("Água sanitária", 1, "01"),
      item("Vassoura", 1, "01"),
      item("Perflex", 1, "01 rolo"),
      item("Cilindro O2 portátil com máscara de Hudson", 150, "150 bar", { reportThreshold: 100, unitLabel: "bar" }),
      item("Cilindro O2 grande com máscara de Hudson", 150, "150 bar", { reportThreshold: 100, unitLabel: "bar" })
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
      item("Borrifador de álcool", 2, "02")
    ]
  }
];

export function createInitialChecklistState() {
  return normalizeChecklistState({
    activeCategory: CHECKLIST_CATEGORIES[0]?.id || "",
    categories: CHECKLIST_CATEGORIES.map((category) => ({
      ...category,
      items: category.items.map((entry) => createChecklistItem(entry, {}, category.id))
    })),
    report: ""
  });
}

export function normalizeChecklistState(state) {
  const categories = state.categories?.length ? state.categories : CHECKLIST_CATEGORIES;
  return {
    activeCategory: state.activeCategory || CHECKLIST_CATEGORIES[0]?.id || "",
    categories: CHECKLIST_CATEGORIES.map((category, index) => {
      const sourceCategory = categories.find((entry) => entry.id === category.id) || categories[index] || category;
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
    report: state.report || ""
  };
}

export function syncChecklistFromForm(state, formData) {
  const next = normalizeChecklistState(state);
  next.categories = next.categories.map((category) => ({
    ...category,
    items: category.items.map((entry) => {
      const status = formData.get(`status_${entry.id}`) || "";
      let found = formData.get(`found_${entry.id}`) || String(entry.expected);
      const observation = normalizeObservation(formData.get(`observation_${entry.id}`) || entry.observation || "");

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
        status,
        ok: status === "has",
        missing: status === "missing"
      };
    })
  }));
  return next;
}

export function buildMissingItemsReport(state) {
  const lines = ["*Checklist APH - Almoxarifado*", ""];
  const relevantByCategory = [];

  for (const category of state.categories || []) {
    const relevant = category.items
      .map((entry) => {
        const found = toNumber(entry.found);
        const reportThreshold = entry.reportThreshold ?? entry.expected;
        const missingQty = Math.max(reportThreshold - found, 0);
        const observation = normalizeObservation(entry.observation || "");
        if (missingQty <= 0 && !observation) return null;
        return {
          label: entry.label,
          found,
          missingQty,
          reportThreshold,
          unitLabel: entry.unitLabel || "",
          observation
        };
      })
      .filter(Boolean);

    if (relevant.length) relevantByCategory.push({ label: category.label, items: relevant });
  }

  if (!relevantByCategory.length) {
    return ["*Checklist APH - Almoxarifado*", "", "Nenhum item faltante ou observação registrada no checklist."].join("\n");
  }

  lines.push("Itens faltantes identificados:");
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
        lines.push(`--Observação: ${item.observation}`);
      }
    }
    lines.push("");
  }

  return lines.join("\n").trim();
}

export function buildChecklistSummary(state) {
  return buildMissingItemsReport(state);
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
