"use client";

import { InvoiceItem } from "../data/types";

const inputStyles =
  "w-full rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:border-indigo-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30";

export default function ItemRow({
  item,
  categories,
  onUpdate,
  onRemove,
  errors
}: {
  item: InvoiceItem;
  categories: string[];
  onUpdate: (id: string, field: keyof InvoiceItem, value: string | number) => void;
  onRemove: (id: string) => void;
  errors?: Partial<Record<keyof InvoiceItem, string>>;
}) {
  return (
    <div className="grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 shadow-[0_12px_30px_rgba(15,23,42,0.35)] lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
      <div className="space-y-1">
        <input
          value={item.name}
          onChange={(event) => onUpdate(item.id, "name", event.target.value)}
          placeholder="Item name"
          className={inputStyles}
          aria-invalid={Boolean(errors?.name)}
          aria-label="Item name"
        />
        {errors?.name && <p className="text-xs text-rose-300">{errors.name}</p>}
      </div>
      <div className="space-y-1">
        <input
          type="number"
          min={1}
          value={item.quantity}
          onChange={(event) => onUpdate(item.id, "quantity", Number(event.target.value))}
          className={inputStyles}
          aria-invalid={Boolean(errors?.quantity)}
          aria-label="Item quantity"
        />
        {errors?.quantity && <p className="text-xs text-rose-300">{errors.quantity}</p>}
      </div>
      <div className="space-y-1">
        <input
          type="number"
          min={0}
          step={0.01}
          value={item.price}
          onChange={(event) => onUpdate(item.id, "price", Number(event.target.value))}
          className={inputStyles}
          aria-invalid={Boolean(errors?.price)}
          aria-label="Item price"
        />
        {errors?.price && <p className="text-xs text-rose-300">{errors.price}</p>}
      </div>
      <select
        value={item.category}
        onChange={(event) => onUpdate(item.id, "category", event.target.value)}
        className={inputStyles}
        aria-label="Item category"
      >
        {categories.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        className="rounded-full border border-slate-400/30 px-3 py-2 text-xs uppercase tracking-[0.2em] text-slate-200 transition hover:border-rose-400/60 hover:text-rose-200"
        aria-label="Remove item"
      >
        Remove
      </button>
    </div>
  );
}
