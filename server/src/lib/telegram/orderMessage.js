const delivery = {
  novaPoshta: "Нова пошта",
  ukrPoshta: "Укрпошта",
  pickup: "Самовивіз",
};
const payment = { cash: "Готівкою при отриманні", card: "Карткою", online: "Онлайн" };
const currency = new Intl.NumberFormat("uk-UA", {
  style: "currency",
  currency: "UAH",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };

// Bound the escaped field without cutting an HTML entity or a Unicode character.
function line(value, limit = 200) {
  const text = String(value ?? "")
    .replace(/[\p{Cc}\p{Cf}\s]+/gu, " ")
    .trim();
  let result = "";
  for (const char of text) {
    const part = entities[char] ?? char;
    if (result.length + part.length > limit) return result.trimEnd() + "…";
    result += part;
  }
  return result;
}

function variantRow(item) {
  const label = line(item.variant?.label, 60);
  const price = currency.format(item.price);
  const amount =
    item.quantity === 1
      ? `1 шт.  —  <b>${price}</b>`
      : `${item.quantity} × ${price}  =  <b>${currency.format(item.quantity * item.price)}</b>`;
  return label ? `${label}  ·  ${amount}` : amount;
}

function productBlocks(items, budget) {
  const groups = new Map();
  for (const item of items) {
    const key = item.productId ? String(item.productId) : item;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }

  // Keep complete rows and always reserve space for payment and delivery details.
  let text = "";
  let remaining = items.length;
  for (const group of groups.values()) {
    let block = `<blockquote><b>${line(group[0].title)}</b>`;
    for (const [index, item] of group.entries()) {
      const row = "\n" + variantRow(item);
      if (text.length + block.length + row.length + "</blockquote>\n\n".length > budget) {
        if (index > 0) text += block + "</blockquote>\n\n";
        return text + `<i>Ще позицій: ${remaining}. Повний список в адмінпанелі.</i>`;
      }
      block += row;
      remaining--;
    }
    text += block + "</blockquote>\n\n";
  }
  return text.trimEnd();
}

function destination(address) {
  const city = line(address.city);
  const postalCode = line(address.postalCode, 20);
  let location = line(address.address, 320).replace(
    /^(Нова пошта|Укрпошта|Самовивіз):\s*/iu,
    "",
  );
  if (address.deliveryMethod === "pickup") {
    // Checkout includes the city in both the pickup prefix and the store address.
    location = location
      .split(/,\s*/u)
      .filter((part) => part !== city)
      .join(", ");
  }
  const locality = [city, postalCode].filter(Boolean).join(", ");
  return [locality && `📍 ${locality}`, location].filter(Boolean);
}

function orderDetails(
  { shippingAddress: address, paymentMethod },
  { includeContacts, includeAddress },
) {
  const lines = [`📦 <b>Доставка</b>  ·  ${delivery[address.deliveryMethod] || "—"}`];
  if (includeAddress) lines.push(...destination(address), "");
  const icon = paymentMethod === "cash" ? "💵" : "💳";
  lines.push(`${icon} <b>Оплата</b>  ·  ${payment[paymentMethod] || "—"}`);
  if (includeContacts) {
    lines.push("", `👤 <b>${line(address.fullName)}</b>`, line(address.phone, 32));
    const comment = line(address.comment, 400);
    if (comment) lines.push("", "<b>Коментар</b>", `<i>${comment}</i>`);
  }
  return lines.join("\n");
}

function orderMessage(order, options = {}) {
  const number = line(String(order._id).slice(-8).toUpperCase());
  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const heading = [
    `🐾 <b>Нове замовлення</b>  <code>#${number}</code>`,
    `<b>${currency.format(order.total)}</b>  ·  ${quantity} шт.`,
  ].join("\n");
  const details = orderDetails(order, options);
  const products = productBlocks(order.items, 4000 - heading.length - details.length);
  return [heading, products, details].join("\n\n");
}

module.exports = { orderMessage };
