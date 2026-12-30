import { ArrowUp, ArrowDown, Plus, Trash2 } from "lucide-react";
import { Button, Panel, Field } from "../ui";
import { newVariant } from "@/lib/productForm";

export default function VariantEditor({ rows, setRows }) {
  function move(index, delta) {
    const next = rows.slice();
    const [row] = next.splice(index, 1);
    next.splice(index + delta, 0, row);
    setRows(next);
  }
  return (
    <Panel
      title="Варианты и цены"
      action={
        <Button onClick={() => setRows([...rows, newVariant()])}>
          <Plus />
          Добавить вариант
        </Button>
      }
    >
      <small>
        Чтобы добавить товар в «Акционные товары», укажите старую цену выше
        текущей хотя бы для одного варианта. Для снятия скидки очистите старую цену.
      </small>
      {rows.map((v, i) => {
        const edit = (patch) =>
          setRows(
            rows.map((item, index) =>
              index === i ? { ...item, ...patch } : item,
            ),
          );
        return (
          <fieldset key={v.sku || i} className="mt-4 subpanel">
            <div className="row mb-3">
              <h3>Вариант {i + 1}</h3>
              {rows.length > 1 && (
                <div className="actions">
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={"Поднять вариант " + (i + 1)}
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={"Опустить вариант " + (i + 1)}
                    onClick={() => move(i, 1)}
                    disabled={i === rows.length - 1}
                  >
                    <ArrowDown />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    aria-label={"Убрать вариант " + (i + 1)}
                    onClick={() =>
                      setRows(rows.filter((_, index) => index !== i))
                    }
                  >
                    <Trash2 />
                  </button>
                </div>
              )}
            </div>
            <div className="fields">
              <Field label="Вес или размер *">
                <input
                  required
                  placeholder="5 кг"
                  value={v.label}
                  onChange={(e) => edit({ label: e.target.value })}
                />
              </Field>
              <Field label="SKU">
                <input
                  value={v.sku}
                  placeholder="Создаётся при сохранении"
                  readOnly
                />
              </Field>
            </div>
            <div className="fields three mt-4">
              {["current", "old"].map((key) => (
                <Field
                  key={key}
                  label={key === "current" ? "Цена, ₴ *" : "Старая цена, ₴"}
                >
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required={key === "current"}
                    value={v.price[key] ?? ""}
                    onChange={(e) =>
                      edit({ price: { ...v.price, [key]: e.target.value } })
                    }
                  />
                </Field>
              ))}
              <Field label="Наличие *">
                <select
                  required
                  value={v.availability}
                  onChange={(e) => edit({ availability: e.target.value })}
                >
                  <option value="" disabled>
                    Выберите наличие
                  </option>
                  <option value="in_stock">В наличии</option>
                  <option value="out_of_stock">Нет в наличии</option>
                </select>
              </Field>
            </div>
          </fieldset>
        );
      })}
    </Panel>
  );
}
