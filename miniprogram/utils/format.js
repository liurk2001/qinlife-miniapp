function money(value) {
  const amount = Number(value || 0);
  return amount > 0 ? `¥${amount.toFixed(0)}起` : "预约咨询";
}

function dateText(value) {
  if (!value) return "";
  return value.slice(0, 10);
}

module.exports = {
  money,
  dateText
};
