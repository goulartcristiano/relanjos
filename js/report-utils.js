export function formatDate(value) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${day}/${month}/${year}`;
}

export function formatTimelineTime(value) {
  return value ? `${value}hs` : "****";
}

export function getOccurrenceType(data) {
  if (data.occurrenceType === "Outros" && data.otherOccurrenceType.trim()) {
    return data.otherOccurrenceType.trim();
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
