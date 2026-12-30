import { useState } from "react";
import { Badge, Button, Modal, Notice, Photo, Field } from "../ui";
import { statuses, date, money } from "@/lib/format";
import { changeOrderStatus, getApiErrorMessage } from "@/lib/api";

const methods = {
  card: "Картой",
  cash: "Наличными",
  online: "Онлайн",
  novaPoshta: "Нова пошта",
  ukrPoshta: "Укрпошта",
  pickup: "Самовывоз",
};
export default function OrderDetails({ order, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(order.status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const info = order.shippingAddress || {};
  async function save() {
    setBusy(true);
    setError("");
    try {
      const updated = await changeOrderStatus(order._id, selected);
      onUpdate(updated);
      setOpen(false);
    } catch (err) {
      setError(getApiErrorMessage(err, "Не удалось обновить статус заказа."));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={"Заказ № " + order._id.slice(-8)}
      open={open}
      busy={busy}
      onOpenChange={(value) => {
        setOpen(value);
        setSelected(order.status);
        setError("");
      }}
      trigger={<Button>Подробнее</Button>}
    >
      <div className="row">
        <span>{date(order.createdAt)}</span>
        <Badge tone={order.status}>
          {statuses[order.status] || order.status}
        </Badge>
      </div>
      <div className="fields subpanel">
        <div>
          <small>{order.isGuest ? "Гость" : "Покупатель"}</small>
          <strong>{info.fullName}</strong>
          <p>{info.phone}</p>
          {info.email}
        </div>
        <div>
          <small>
            Доставка ·{" "}
            {methods[info.deliveryMethod] || info.deliveryMethod || "—"}
          </small>
          <strong>{info.city}</strong>
          <p>{info.address}</p>
          {info.postalCode}
        </div>
      </div>
      {info.comment && (
        <div>
          <small>Комментарий</small>
          {info.comment}
        </div>
      )}
      <div className="stack subpanel">
        <h3>Состав заказа</h3>
        {order.items.map((item, index) => (
          <div key={item._id || index} className="flex items-start gap-3">
            <Photo src={item.image} />
            <div className="flex-1 min-w-0">
              <strong>{item.title}</strong>
              <p>
                {item.variant?.label ||
                  [item.variant?.size, item.variant?.color]
                    .filter(Boolean)
                    .join(" · ")}
              </p>
              {item.variant?.sku && <small>SKU {item.variant.sku}</small>}
              <small>
                {item.quantity} × {money(item.price)}
              </small>
            </div>
            <strong>{money(item.price * item.quantity)}</strong>
          </div>
        ))}
        <div className="row subpanel">
          <span>
            Оплата · {methods[order.paymentMethod] || order.paymentMethod}
          </span>
          <h2>Итого {money(order.total)}</h2>
        </div>
      </div>
      <Field label="Статус заказа">
        <select
          disabled={busy}
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          {Object.entries(statuses).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      {error && <Notice>{error}</Notice>}
      <div className="actions">
        <Button
          tone={selected === "cancelled" ? "danger" : "primary"}
          disabled={busy || selected === order.status}
          onClick={save}
        >
          {busy
            ? "Сохраняем…"
            : selected === "cancelled"
              ? "Подтвердить отмену заказа"
              : "Сохранить статус"}
        </Button>
        <Button onClick={() => setOpen(false)} disabled={busy}>
          Закрыть
        </Button>
      </div>
    </Modal>
  );
}
