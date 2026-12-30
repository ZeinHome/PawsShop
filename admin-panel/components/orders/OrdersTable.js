import { Badge } from "../ui";
import { date, money, statuses } from "@/lib/format";
import OrderDetails from "./OrderDetails";

export default function OrdersTable({ rows, onUpdate }) {
  return (
    <div className="table-wrap">
      <table aria-label="Заказы">
        <thead>
          <tr>
            <th>Заказ</th>
            <th>Клиент</th>
            <th>Единиц</th>
            <th>Сумма</th>
            <th>Статус</th>
            <th className="text-right">Действия</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o._id}>
              <td>
                <div>
                  <strong>№ {o._id.slice(-8)}</strong>
                  <small>{date(o.createdAt)}</small>
                </div>
              </td>
              <td data-label="Клиент">
                <div>
                  {o.shippingAddress?.fullName}
                  <small>
                    {o.isGuest ? "Гость" : "С аккаунтом"} ·{" "}
                    {o.shippingAddress?.phone}
                  </small>
                </div>
              </td>
              <td data-label="Единиц">
                {o.items.reduce((n, line) => n + line.quantity, 0)}
              </td>
              <td data-label="Сумма">
                <strong>{money(o.total)}</strong>
              </td>
              <td data-label="Статус">
                <Badge tone={o.status}>{statuses[o.status]}</Badge>
              </td>
              <td className="text-right">
                <OrderDetails order={o} onUpdate={onUpdate} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
