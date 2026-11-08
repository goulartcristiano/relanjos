export const DIGITAL_BOOK_DATA = {
  defaults: {
    base: "Porto de Imbituba",
    vtr: "Bravo 84"
  },
  sections: [
    {
      title: "1. Dados do turno",
      fields: [
        { name: "date", label: "Data", type: "date", reportLayout: "date" },
        { name: "base", label: "Base", type: "select", options: ["Porto de Imbituba"], reportLayout: "bold" },
        { name: "shift", label: "Turno", type: "select", options: ["Diurno", "Noturno"], reportLayout: "bold" },
        { name: "vtr", label: "VTR", type: "select", options: ["Bravo 84"], reportLayout: "bold" },
        { name: "odometer", label: "Odômetro", type: "number", reportLayout: "bold" }
      ],
      content: [],
      reportHeading: null
    },
    {
      title: "2. Equipe",
      fields: [
        { name: "driverRescuer", label: "Condutor Socorrista", type: "text", reportLayout: "bullet" },
        { name: "rescuer", label: "Socorrista", type: "text", reportLayout: "bullet" }
      ],
      content: [],
      observation: { name: "teamObservation", label: "Observação da equipe" },
      reportHeading: "Equipe"
    },
    {
      title: "3. Checklist",
      fields: [
        { name: "checklistVtr", label: "VTR", type: "radio", options: ["Enviado", "Não enviado"], reportLayout: "bullet" },
        { name: "checklistAph", label: "APH", type: "radio", options: ["Enviado", "Não enviado"], reportLayout: "bullet" },
        { name: "checklistAlmox", label: "Almoxarifado", type: "radio", options: ["Enviado", "Não enviado"], reportLayout: "bullet" }
      ],
      content: [],
      observation: { name: "checklistObservation", label: "Observação do checklist" },
      reportHeading: "Checklist"
    },
    {
      title: "4. Bafômetro",
      fields: [
        { name: "breathalyzerStatus", label: "Bafômetro realizado?", type: "radio", options: ["Realizado", "Não Realizado"], reportLayout: "bullet", reportLabel: "Status" }
      ],
      content: [
        {
          type: "condition",
          field: "breathalyzerStatus",
          value: "Realizado",
          items: [
            { type: "field", field: { name: "tpaCount", label: "Número de TPAs", type: "number", reportLayout: "bullet" } },
            { type: "field", field: { name: "breathalyzerRefusal", label: "Houve recusa?", type: "radio", options: ["Sim", "Não"], reportLayout: "bullet" } },
            { type: "condition", field: "breathalyzerRefusal", value: "Sim", items: [{ type: "records", list: "refusalTpas" }] },
            { type: "field", field: { name: "breathalyzerPositive", label: "Teste positivo?", type: "radio", options: ["Sim", "Não"], reportLayout: "bullet" } },
            { type: "condition", field: "breathalyzerPositive", value: "Sim", items: [{ type: "records", list: "positiveTpas" }] }
          ]
        }
      ],
      observation: { name: "breathalyzerObservation", label: "Observação do bafômetro" },
      reportHeading: "Bafômetro"
    },
    {
      title: "5. Ocorrências",
      fields: [
        { name: "occurrenceStatus", label: "Houve ocorrência?", type: "radio", options: ["Sim", "Não"], reportLayout: "bullet" }
      ],
      content: [
        { type: "condition", field: "occurrenceStatus", value: "Sim", items: [{ type: "records", list: "occurrences" }] }
      ],
      observation: { name: "occurrenceObservation", label: "Observação das ocorrências" },
      reportHeading: "Ocorrência"
    },
    {
      title: "6. Alterações",
      fields: [
        { name: "changesStatus", label: "Houve alterações?", type: "radio", options: ["Sim", "Não"], reportLayout: "bullet" }
      ],
      content: [
        { type: "condition", field: "changesStatus", value: "Sim", items: [{ type: "records", list: "changes" }] }
      ],
      observation: { name: "changesObservation", label: "Observação das alterações" },
      reportHeading: "Alterações"
    }
  ],
  records: {
    refusalTpas: {
      title: "TPA da recusa",
      addLabel: "Adicionar TPA",
      reportTitle: "TPA",
      fields: [
        { name: "name", label: "Nome do TPA", type: "text" },
        { name: "role", label: "Função do TPA", type: "text" }
      ]
    },
    positiveTpas: {
      title: "TPA do teste positivo",
      addLabel: "Adicionar TPA",
      reportTitle: "TPA",
      fields: [
        { name: "name", label: "Nome do TPA", type: "text" },
        { name: "role", label: "Função do TPA", type: "text" }
      ]
    },
    occurrences: {
      title: "Ocorrência",
      addLabel: "Adicionar ocorrência",
      reportTitle: "Ocorrência",
      fields: [
        { name: "location", label: "Local", type: "text" },
        { name: "type", label: "Tipo", type: "select", options: ["Clínico", "Trauma"] },
        { name: "victimName", label: "Nome da vítima", type: "text" },
        { name: "victimRole", label: "Função", type: "text" },
        { name: "victimCompany", label: "Empresa", type: "text" },
        { name: "transport", label: "Transporte", type: "select", options: ["Sim", "Recusou"], reportValues: { Sim: "Encaminhado ao HSC.", Recusou: "Recusou transporte" } },
        { name: "summary", label: "Principal queixa", type: "text" }
      ]
    },
    changes: {
      title: "Alteração",
      addLabel: "Adicionar alteração",
      reportTitle: "Alteração",
      fields: [
        { name: "description", label: "Descrição", type: "textarea" }
      ]
    }
  }
};

export const DIGITAL_BOOK_FIELD_NAMES = getSectionFields(DIGITAL_BOOK_DATA.sections).map(({ name }) => name);

function getSectionFields(sections) {
  return sections.flatMap((section) => [
    ...section.fields,
    ...(section.observation ? [section.observation] : []),
    ...getContentFields(section.content || [])
  ]);
}

function getContentFields(items) {
  return items.flatMap((item) => {
    if (item.type === "field") return [item.field];
    if (item.type === "condition") return getContentFields(item.items);
    return [];
  });
}
