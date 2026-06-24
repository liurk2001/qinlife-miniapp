export function money(value?: number | string) {
  const amount = Number(value || 0);
  return amount > 0 ? `¥${amount.toFixed(0)}起` : "预约咨询";
}

export function dateText(value?: string) {
  if (!value) return "";
  return value.slice(0, 10);
}
