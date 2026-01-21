"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import Header from "./components/Header";
import Footer from "./components/Footer";
import InvoiceTable from "./components/InvoiceTable";
import ItemRow from "./components/ItemRow";
import Dashboard from "./components/Dashboard";
import Badge from "./components/Badge";

import { demoClient, demoInvoices, demoItems } from "./data/demoData";
import { buildInvoice, buildTotals, generateInvoiceNumber, initialState, invoiceReducer } from "./data/invoiceReducer";
import type { ClientProfile, InvoiceItem, InvoiceStatus, SavedInvoice } from "./data/types";

const STORAGE_KEY = "invoiceforge-invoices";
const ONBOARDING_KEY = "invoiceforge-onboarding";

const panelStyles =
  "rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.35)]";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function HomePage() {
  const [state, dispatch] = useReducer(invoiceReducer, initialState);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [issuedAt, setIssuedAt] = useState("");
  const [highlightTotal, setHighlightTotal] = useState(false);
  const [categoryInput, setCategoryInput] = useState("");
  const [editingInvoice, setEditingInvoice] = useState<SavedInvoice | null>(null);
  const [currentStatus, setCurrentStatus] = useState<InvoiceStatus>("Unpaid");
  const [isOnline, setIsOnline] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const invoiceRef = useRef<HTMLDivElement | null>(null);

  const totals = useMemo(
    () => buildTotals(state.items, state.categories, state.promoCode, state.taxEnabled),
    [state.items, state.categories, state.promoCode, state.taxEnabled]
  );

  const currencyFormatter = useMemo(() => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: state.currency
    }).format;
  }, [state.currency]);

  const itemErrors = useMemo(() => {
    const errors: Record<string, Partial<Record<keyof InvoiceItem, string>>> = {};

    state.items.forEach((item) => {
      const entry: Partial<Record<keyof InvoiceItem, string>> = {};
      if (!item.name.trim()) entry.name = "Item name is required.";
      if (!Number.isFinite(item.quantity) || item.quantity <= 0) {
        entry.quantity = "Quantity must be greater than 0.";
      }
      if (!Number.isFinite(item.price) || item.price < 0) {
        entry.price = "Price must be 0 or more.";
      }
      if (Object.keys(entry).length > 0) {
        errors[item.id] = entry;
      }
    });

    return errors;
  }, [state.items]);

  const clientErrors = useMemo(() => {
    const errors: Partial<Record<keyof ClientProfile, string>> = {};
    if (!state.client.name.trim()) errors.name = "Client name is required.";
    if (!state.client.email.trim()) {
      errors.email = "Client email is required.";
    } else if (!emailRegex.test(state.client.email)) {
      errors.email = "Enter a valid email address.";
    }
    return errors;
  }, [state.client]);

  const hasErrors =
    Object.keys(itemErrors).length > 0 || Object.keys(clientErrors).length > 0 || state.items.length === 0;

  const categoryTotals = useMemo(() => {
    return state.items.reduce<Record<string, number>>((acc, item) => {
      const value = item.quantity * item.price;
      acc[item.category] = (acc[item.category] || 0) + value;
      return acc;
    }, {});
  }, [state.items]);

  useEffect(() => {
    setInvoiceNumber(generateInvoiceNumber());
    setIssuedAt(new Date().toLocaleString());

    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        dispatch({ type: "load_saved", invoices: parsed });
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }

    const onboardingSeen = window.localStorage.getItem(ONBOARDING_KEY);
    if (!onboardingSeen) {
      setShowOnboarding(true);
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    setIsOnline(navigator.onLine);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedInvoices));
  }, [state.savedInvoices]);

  useEffect(() => {
    setHighlightTotal(true);
    const timeout = setTimeout(() => setHighlightTotal(false), 900);
    return () => clearTimeout(timeout);
  }, [totals.total]);

  const handleSaveInvoice = () => {
    if (hasErrors) return;

    const baseInvoice = editingInvoice ?? buildInvoice(state, totals);

    const nextInvoice: SavedInvoice = {
      ...baseInvoice,
      items: state.items,
      totals,
      promoCode: state.promoCode || undefined,
      currency: state.currency,
      client: state.client,
      status: currentStatus,
      notes: state.notes || undefined
    };

    if (editingInvoice) {
      dispatch({ type: "update_invoice", invoice: nextInvoice });
    } else {
      dispatch({ type: "save_invoice", invoice: nextInvoice });
    }

    setEditingInvoice(null);
    setInvoiceNumber(generateInvoiceNumber());
    setIssuedAt(new Date().toLocaleString());
    setCurrentStatus("Unpaid");
  };

  const handleDownloadPDF = async () => {
    if (!invoiceRef.current) return;
    const canvas = await html2canvas(invoiceRef.current, {
      backgroundColor: "#0f172a",
      scale: 2
    });
    const imageData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const width = pdf.internal.pageSize.getWidth();
    const height = (canvas.height * width) / canvas.width;
    pdf.addImage(imageData, "PNG", 0, 0, width, height);
    pdf.save(`${invoiceNumber || "invoice"}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleLoadDemo = () => {
    dispatch({ type: "load_demo", items: demoItems, invoices: demoInvoices, client: demoClient });
    dispatch({ type: "set_promo", value: "NEON10" });
    dispatch({ type: "set_notes", value: "Thanks for partnering with InvoiceForge." });
  };

  const handleCategoryAdd = () => {
    const name = categoryInput.trim().toLowerCase();
    if (!name) return;
    dispatch({ type: "add_category", name });
    setCategoryInput("");
  };

  const handleEditInvoice = (invoice: SavedInvoice) => {
    setEditingInvoice(invoice);
    dispatch({ type: "set_items", items: invoice.items });
    dispatch({ type: "set_client", field: "name", value: invoice.client.name });
    dispatch({ type: "set_client", field: "email", value: invoice.client.email });
    dispatch({ type: "set_client", field: "company", value: invoice.client.company });
    dispatch({ type: "set_promo", value: invoice.promoCode ?? "" });
    dispatch({ type: "set_currency", value: invoice.currency });
    dispatch({ type: "set_notes", value: invoice.notes ?? "" });
    setCurrentStatus(invoice.status);
    setInvoiceNumber(invoice.invoiceNumber);
    setIssuedAt(new Date(invoice.createdAt).toLocaleString());
  };

  const handleToggleStatus = (invoice: SavedInvoice) => {
    const updated = { ...invoice, status: invoice.status === "Paid" ? "Unpaid" : "Paid" };
    dispatch({ type: "update_invoice", invoice: updated });
  };

  const handleCloseOnboarding = () => {
    window.localStorage.setItem(ONBOARDING_KEY, "seen");
    setShowOnboarding(false);
  };

  const itemCategories = state.categories.map((category) => category.name);
  const invoiceCount = state.savedInvoices.length;
  const highValue = totals.total >= 100;
  const discounted = totals.discount > 0;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <Header isOnline={isOnline} />

      {showOnboarding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-6">
          <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl">
            <h2 className="text-2xl font-semibold text-white">Welcome to InvoiceForge</h2>
            <p className="mt-2 text-sm text-slate-300">
              Here is a quick walkthrough so you can start fast:
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              <li>• Add items and watch totals update live.</li>
              <li>• Attach a client profile to every invoice.</li>
              <li>• Save invoices offline and export PDFs instantly.</li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  handleLoadDemo();
                  handleCloseOnboarding();
                }}
                className="rounded-full border border-indigo-400/70 bg-indigo-500/20 px-4 py-2 text-xs uppercase tracking-[0.3em] text-white"
              >
                Load Sample Invoice
              </button>
              <button
                type="button"
                onClick={handleCloseOnboarding}
                className="rounded-full border border-slate-300/30 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-200"
              >
                Start Fresh
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-8">
          <InvoiceTable onAddItem={() => dispatch({ type: "add_item" })}>
            <AnimatePresence initial={false}>
              {state.items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <ItemRow
                    item={item}
                    categories={itemCategories}
                    errors={itemErrors[item.id]}
                    onUpdate={(id, field, value) =>
                      dispatch({ type: "update_item", id, field, value })
                    }
                    onRemove={(id) => dispatch({ type: "remove_item", id })}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </InvoiceTable>

          <section className={panelStyles}>
            <h2 className="text-xl font-semibold text-white">Client Profile</h2>
            <p className="text-sm text-white/60">Attach billing information to each invoice.</p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-[0.3em] text-slate-300/70">
                  Client Name
                </label>
                <input
                  value={state.client.name}
                  onChange={(event) =>
                    dispatch({ type: "set_client", field: "name", value: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                  aria-invalid={Boolean(clientErrors.name)}
                />
                {clientErrors.name && <p className="text-xs text-rose-300">{clientErrors.name}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-[0.3em] text-slate-300/70">
                  Email
                </label>
                <input
                  value={state.client.email}
                  onChange={(event) =>
                    dispatch({ type: "set_client", field: "email", value: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                  aria-invalid={Boolean(clientErrors.email)}
                />
                {clientErrors.email && <p className="text-xs text-rose-300">{clientErrors.email}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-[0.3em] text-slate-300/70">
                  Company
                </label>
                <input
                  value={state.client.company}
                  onChange={(event) =>
                    dispatch({ type: "set_client", field: "company", value: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className={panelStyles}>
            <h2 className="text-xl font-semibold text-white">Taxes & Discounts</h2>
            <p className="text-sm text-white/60">
              Configure promo codes, tiered discounts, and per-category tax rates.
            </p>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="space-y-4">
                <label className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Promo Code</label>
                <input
                  value={state.promoCode}
                  onChange={(event) => dispatch({ type: "set_promo", value: event.target.value })}
                  placeholder="NEON10"
                  className="w-full rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                />
                <div className="text-xs text-slate-300">
                  Try <span className="text-indigo-200">NEON10</span> or
                  <span className="text-emerald-200"> HACK20</span> for a bonus discount.
                </div>

                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Tiered Discounts</p>
                  <ul className="mt-2 space-y-1">
                    <li>Subtotal over $50 → 10% off</li>
                    <li>Subtotal over $150 → 15% off</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs uppercase tracking-[0.3em] text-slate-300/70">
                    Category Tax Rates
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-200">
                    <input
                      type="checkbox"
                      checked={state.taxEnabled}
                      onChange={(event) =>
                        dispatch({ type: "set_tax_enabled", value: event.target.checked })
                      }
                    />
                    Tax enabled
                  </label>
                </div>

                <div className="space-y-3">
                  {state.categories.map((category) => (
                    <div key={category.name} className="flex items-center gap-3">
                      <span className="w-24 text-sm text-slate-200">{category.name}</span>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={category.taxRate}
                        onChange={(event) =>
                          dispatch({
                            type: "update_category_rate",
                            name: category.name,
                            taxRate: Number(event.target.value)
                          })
                        }
                        className="w-24 rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                      />
                      <span className="text-xs text-slate-300">%</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <input
                    value={categoryInput}
                    onChange={(event) => setCategoryInput(event.target.value)}
                    placeholder="Add category"
                    className="flex-1 rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCategoryAdd}
                    className="rounded-full border border-indigo-400/60 px-4 py-2 text-xs uppercase tracking-[0.3em] text-indigo-100 transition hover:border-indigo-300 hover:bg-indigo-500/10"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className={panelStyles}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white">Finalize & Export</h2>
                <p className="text-sm text-white/60">Save invoices locally, export PDFs, or print.</p>
              </div>
              <div className="flex flex-wrap gap-3 no-print">
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="rounded-full border border-emerald-300/50 px-4 py-2 text-xs uppercase tracking-[0.3em] text-emerald-100 transition hover:border-emerald-300 hover:bg-emerald-400/10"
                >
                  Load Sample
                </button>
                <button
                  type="button"
                  onClick={handleSaveInvoice}
                  disabled={hasErrors}
                  className={`rounded-full border px-4 py-2 text-xs uppercase tracking-[0.3em] transition ${
                    hasErrors
                      ? "border-slate-500/40 text-slate-400"
                      : "border-indigo-400/70 bg-indigo-500/10 text-indigo-100 hover:border-indigo-300"
                  }`}
                >
                  {editingInvoice ? "Update Invoice" : "Save Invoice"}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPDF}
                  className="rounded-full border border-slate-300/40 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-100 transition hover:border-slate-200"
                >
                  Download PDF
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="rounded-full border border-slate-300/40 px-4 py-2 text-xs uppercase tracking-[0.3em] text-slate-100 transition hover:border-slate-200"
                >
                  Print
                </button>
              </div>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div>
                <label className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Currency</label>
                <select
                  value={state.currency}
                  onChange={(event) =>
                    dispatch({ type: "set_currency", value: event.target.value })
                  }
                  className="mt-2 w-full rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="JPY">JPY</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Status</label>
                <select
                  value={currentStatus}
                  onChange={(event) => setCurrentStatus(event.target.value as InvoiceStatus)}
                  className="mt-2 w-full rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                >
                  <option value="Paid">Paid</option>
                  <option value="Unpaid">Unpaid</option>
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Notes</label>
                <textarea
                  value={state.notes}
                  onChange={(event) => dispatch({ type: "set_notes", value: event.target.value })}
                  placeholder="Add a thank-you note or payment terms"
                  className="mt-2 h-24 w-full rounded-xl border border-slate-200/20 bg-white/5 px-3 py-2 text-sm text-white focus:border-indigo-400/60 focus:outline-none"
                />
              </div>
            </div>
            {hasErrors && (
              <p className="mt-4 text-sm text-rose-200">
                Fix validation errors to save the invoice.
              </p>
            )}
          </section>
        </div>

        <div className="space-y-8">
          <section ref={invoiceRef} className="print-card rounded-3xl border border-white/10 bg-white/5 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.35)]">
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-indigo-400/20 bg-indigo-500/10 px-4 py-2 text-xs uppercase tracking-[0.4em] text-indigo-100">
              <span>InvoiceForge</span>
              <span>{currentStatus}</span>
            </div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-indigo-200/70">Invoice</p>
                <h2 className="text-2xl font-semibold text-white">
                  {invoiceNumber || "Generating..."}
                </h2>
                <p className="text-xs text-white/50">Issued · {issuedAt || "Syncing time..."}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {invoiceCount >= 5 && <Badge>Invoice Master</Badge>}
                {highValue && <Badge>High Roller</Badge>}
                {discounted && <Badge>Discount Applied</Badge>}
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Bill To</p>
              <p className="mt-2 text-base text-white">
                {state.client.name || "Client name"}
              </p>
              <p className="text-sm text-slate-300">{state.client.company || "Company"}</p>
              <p className="text-sm text-slate-300">{state.client.email || "email@company.com"}</p>
            </div>

            <div className="mt-6 space-y-3">
              <div className="grid grid-cols-[2fr_1fr_1fr] text-xs uppercase tracking-[0.3em] text-slate-300/70">
                <span>Item</span>
                <span>Qty</span>
                <span className="text-right">Line Total</span>
              </div>
              {state.items.length === 0 && (
                <p className="text-sm text-slate-300">Add items to generate the invoice.</p>
              )}
              {state.items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[2fr_1fr_1fr] items-center rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
                >
                  <div>
                    <p className="text-white">{item.name || "Untitled"}</p>
                    <p className="text-xs text-slate-300">{item.category}</p>
                  </div>
                  <span className="text-slate-200">{item.quantity}</span>
                  <span className="text-right text-white">
                    {currencyFormatter(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-2 text-sm text-slate-200">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span>{currencyFormatter(totals.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Discounts {totals.discountLabel && `(${totals.discountLabel})`}</span>
                <span>-{currencyFormatter(totals.discount)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Tax</span>
                <span>{currencyFormatter(totals.tax)}</span>
              </div>
              <motion.div
                animate={highlightTotal ? { scale: 1.03 } : { scale: 1 }}
                transition={{ duration: 0.4 }}
                className="flex items-center justify-between rounded-2xl border border-indigo-400/40 bg-indigo-500/10 px-4 py-3 text-base font-semibold text-white"
              >
                <span>Total</span>
                <span>{currencyFormatter(totals.total)}</span>
              </motion.div>
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Category Totals</p>
              <div className="mt-3 grid gap-2">
                {Object.entries(categoryTotals).length === 0 && (
                  <p className="text-sm text-slate-300">No categories yet.</p>
                )}
                {Object.entries(categoryTotals).map(([category, total]) => (
                  <div
                    key={category}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                  >
                    <span className="capitalize text-slate-200">{category}</span>
                    <span className="font-medium text-white">{currencyFormatter(total)}</span>
                  </div>
                ))}
              </div>
            </div>

            {state.notes && (
              <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-300/70">Notes</p>
                <p className="mt-2">{state.notes}</p>
              </div>
            )}
          </section>

          <section className={panelStyles}>
            <h2 className="text-xl font-semibold text-white">Invoice History</h2>
            <p className="text-sm text-white/60">Saved invoices with status and quick edit.</p>
            <div className="mt-4 space-y-3">
              {state.savedInvoices.length === 0 && (
                <p className="text-sm text-slate-300">No saved invoices yet.</p>
              )}
              {state.savedInvoices.slice(0, 6).map((invoice) => (
                <div
                  key={invoice.invoiceNumber}
                  className={`rounded-2xl border px-4 py-3 text-sm transition-all ${
                    invoice.totals.total >= 100
                      ? "border-emerald-300/40 bg-emerald-400/10"
                      : "border-white/10 bg-white/5"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-white">{invoice.invoiceNumber}</p>
                      <p className="text-xs text-slate-300">
                        {new Date(invoice.createdAt).toLocaleString()} · {invoice.client.name}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-white">{currencyFormatter(invoice.totals.total)}</p>
                      <p className="text-xs text-slate-300">{invoice.status}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs uppercase tracking-[0.3em] no-print">
                    <button
                      type="button"
                      onClick={() => handleEditInvoice(invoice)}
                      className="rounded-full border border-indigo-400/50 px-3 py-1 text-indigo-100 transition hover:border-indigo-300"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(invoice)}
                      className="rounded-full border border-slate-300/30 px-3 py-1 text-slate-200 transition hover:border-slate-200"
                    >
                      Mark {invoice.status === "Paid" ? "Unpaid" : "Paid"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="mt-10">
        <Dashboard invoices={state.savedInvoices} currencyFormatter={currencyFormatter} />
      </div>

      <Footer />
    </main>
  );
}
