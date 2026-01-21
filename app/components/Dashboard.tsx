"use client";

import { useMemo, useRef } from "react";
import html2canvas from "html2canvas";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis
} from "recharts";

import { SavedInvoice } from "../data/types";

const CHART_COLORS = ["#818cf8", "#38bdf8", "#a78bfa", "#34d399", "#fbbf24"];

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
    <p className="text-xs uppercase tracking-[0.3em] text-slate-300/70">{label}</p>
    <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
  </div>
);

export default function Dashboard({
  invoices,
  currencyFormatter
}: {
  invoices: SavedInvoice[];
  currencyFormatter: (value: number) => string;
}) {
  const exportRef = useRef<HTMLDivElement | null>(null);

  const stats = useMemo(() => {
    const totalInvoices = invoices.length;
    const totalSales = invoices.reduce((sum, invoice) => sum + invoice.totals.total, 0);
    const totalDiscounts = invoices.reduce((sum, invoice) => sum + invoice.totals.discount, 0);
    const averageInvoice = totalInvoices ? totalSales / totalInvoices : 0;

    const itemCounts: Record<string, number> = {};
    const categoryTotals: Record<string, number> = {};

    invoices.forEach((invoice) => {
      invoice.items.forEach((item) => {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + item.quantity;
        categoryTotals[item.category] =
          (categoryTotals[item.category] || 0) + item.quantity * item.price;
      });
    });

    const topItem = Object.entries(itemCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-";
    const topCategory =
      Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-";

    const categoryData = Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value
    }));

    return {
      totalInvoices,
      totalSales,
      totalDiscounts,
      averageInvoice,
      topItem,
      topCategory,
      categoryData
    };
  }, [invoices]);

  const handleExport = async () => {
    if (!exportRef.current) return;
    const canvas = await html2canvas(exportRef.current, { backgroundColor: "#050816" });
    const link = document.createElement("a");
    link.download = "invoiceforge-dashboard.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.35)]">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">InvoiceForge Analytics</h2>
          <p className="text-sm text-white/60">Track invoice stats and category performance.</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="rounded-full border border-indigo-400/50 px-4 py-2 text-xs uppercase tracking-[0.3em] text-indigo-100 transition hover:border-indigo-300 hover:bg-indigo-500/10"
        >
          Export Dashboard
        </button>
      </div>

      <div ref={exportRef} className="mt-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Stat label="Invoices" value={`${stats.totalInvoices}`} />
          <Stat label="Total Revenue" value={currencyFormatter(stats.totalSales)} />
          <Stat label="Average Invoice" value={currencyFormatter(stats.averageInvoice)} />
          <Stat label="Discounts Applied" value={currencyFormatter(stats.totalDiscounts)} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Stat label="Most Sold Item" value={stats.topItem} />
          <Stat label="Top Category" value={stats.topCategory} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Category Mix</p>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.categoryData} dataKey="value" nameKey="name" innerRadius={50}>
                    {stats.categoryData.map((_, index) => (
                      <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderRadius: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Revenue by Category</p>
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.categoryData}>
                  <XAxis dataKey="name" stroke="#cbd5f5" />
                  <YAxis stroke="#cbd5f5" />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderRadius: 12 }} />
                  <Bar dataKey="value" fill="#818cf8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
