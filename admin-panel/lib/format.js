const currency = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
export const money = (value) =>
  Number.isFinite(value) ? currency.format(value) + " ₴" : "—";
export const date = (value) =>
  value
    ? new Date(value).toLocaleString("ru-RU", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : "—";
export const nameOf = (name) =>
  typeof name === "string" ? name : name?.ru || name?.uk || "Без названия";
export const statuses = {
  pending: "Ожидает",
  processing: "В обработке",
  shipped: "Отправлен",
  delivered: "Доставлен",
  cancelled: "Отменён",
};
