import { ReactNode } from "react";

export default function InvoiceTable({
  children,
  onAddItem
}: {
  children: ReactNode;
  onAddItem: () => void;
}) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.35)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Invoice Composer</h2>
          <p className="text-sm text-white/60">Add items, tune taxes, and see totals update live.</p>
        </div>
        <button
          type="button"
          onClick={onAddItem}
          className="rounded-full border border-indigo-400/60 bg-indigo-500/10 px-5 py-2 text-xs uppercase tracking-[0.3em] text-indigo-100 transition hover:border-indigo-300 hover:bg-indigo-500/20"
        >
          Add Item
        </button>
      </div>
      <div className="mt-6 space-y-4">{children}</div>
    </section>
  );
}
