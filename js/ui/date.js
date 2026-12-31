export function toDateInputValue(value) {
  const text = String(value || "").trim();
  if (!text) return "";

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const parts = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (parts) return `${parts[3]}-${parts[2]}-${parts[1]}`;
  return "";
}

export function toBrazilDateDisplay(value) {
  const text = String(value || "").trim();
  if (!text) return "";

  const parts = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (parts) return `${parts[3]}/${parts[2]}/${parts[1]}`;
  return text;
}

export function applyBrazilDateMask(value) {
  const digits = String(value || "").replace(/\D/g, "").slice(0, 8);
  if (!digits) return "";

  const parts = [];
  if (digits.length <= 2) {
    parts.push(digits);
  } else if (digits.length <= 4) {
    parts.push(digits.slice(0, 2), digits.slice(2));
  } else {
    parts.push(digits.slice(0, 2), digits.slice(2, 4), digits.slice(4));
  }

  return parts.filter(Boolean).join("/");
}

// Idade a partir da data de nascimento (aceita dd/mm/aaaa ou aaaa-mm-dd).
// Retorna null se a data nao for valida ou for futura: nesse caso a
// idade digitada na mao fica como esta.
export function calculateAgeFromBirthDate(value) {
  const text = String(value || "").trim();
  let year, month, day;
  const br = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (br) { day = +br[1]; month = +br[2]; year = +br[3]; }
  else if (iso) { year = +iso[1]; month = +iso[2]; day = +iso[3]; }
  else return null;
  const nascimento = new Date(year, month - 1, day);
  if (nascimento.getFullYear() !== year || nascimento.getMonth() !== month - 1 || nascimento.getDate() !== day) {
    return null;
  }
  const hoje = new Date();
  let idade = hoje.getFullYear() - year;
  const aniversarioPassou = hoje.getMonth() > month - 1
    || (hoje.getMonth() === month - 1 && hoje.getDate() >= day);
  if (!aniversarioPassou) idade -= 1;
  return idade >= 0 && idade <= 130 ? idade : null;
}
