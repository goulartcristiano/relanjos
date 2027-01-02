// Formatacoes e leituras pequenas do relatorio: datas, horarios da
// linha do tempo J, tipo de ocorrencia, rotulo CRM/COREN e o prefixo
// "Conforme relato," da descricao manual.
export function formatDate(value) {
  if (!value) return "";
  const text = String(value).trim();
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  const br = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (br) return text;
  const [year, month, day] = text.split("-");
  if (!year || !month || !day) return text;
  return `${day}/${month}/${year}`;
}

export function formatTimelineTime(value) {
  return value ? `${value}hs` : "****";
}

export function isSupportOccurrence(data) {
  return data.occurrenceType === "Apoio";
}

export function getOccurrenceType(data) {
  if (data.occurrenceType === "Outros" && data.otherOccurrenceType.trim()) {
    return data.otherOccurrenceType.trim();
  }
  if (isSupportOccurrence(data) && data.supportTo?.trim()) {
    return `Apoio a ${data.supportTo.trim()}`;
  }
  return data.occurrenceType;
}

export function getRegistryLabel(role) {
  if (role === "Médico" || role === "Médica") return "CRM";
  if (role === "Enfermeiro" || role === "Enfermeira") return "COREN";
  return "Registro profissional";
}

export function getVictimSituation(data) {
  if (data.victimSituation === "Outros") return data.otherVictimSituation.trim();
  return data.victimSituation.trim();
}

export function getReportLocation(data) {
  if (data.startMode === "base") return "Base";
  return data.location.trim();
}

export function stripConformeRelatoPrefix(value) {
  return value.replace(/^conforme relato,\s*/i, "");
}

export function ensureConformeRelatoPrefix(value) {
  const text = stripConformeRelatoPrefix(value);
  if (!text.trim()) return "";
  return `Conforme relato, ${text}`;
}
