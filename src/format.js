
export function formatSalary(value) {
  const s = String(value == null ? '' : value).trim();
  if (!s) return '';

  if (/^\d[\d\s\u00A0]*$/.test(s)) {
    const digits = s.replace(/\D/g, '');
    return `${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0')} ₽`;
  }

  if (/\d/.test(s) && !/(₽|руб|р\.)/i.test(s)) return `${s} ₽`;
  return s;
}
