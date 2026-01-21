"use client";

import { useEffect, useState } from "react";
import AppearanceToggles from "./AppearanceToggles";

export default function Header({ isOnline }: { isOnline: boolean }) {
  const [timestamp, setTimestamp] = useState<Date | null>(null);

  useEffect(() => {
    setTimestamp(new Date());
    const interval = setInterval(() => setTimestamp(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="mb-8 rounded-3xl border border-white/10 bg-white/5 px-6 py-6 shadow-[0_18px_40px_rgba(15,23,42,0.35)]">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-indigo-200/80">InvoiceForge</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">Advanced Invoice Command Center</h1>
          <p className="mt-2 max-w-xl text-sm text-white/70">
            Build, manage, and export invoices with live analytics, clean futurism, and hackathon-ready
            polish.
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 text-xs uppercase tracking-[0.3em] text-slate-300/80">
          <div className="flex items-center gap-3">
            <span>{timestamp ? timestamp.toLocaleString() : "Syncing time..."}</span>
            <span
              className={`rounded-full border px-3 py-1 text-[10px] tracking-[0.2em] ${
                isOnline
                  ? "border-emerald-300/40 bg-emerald-400/10 text-emerald-100"
                  : "border-rose-300/40 bg-rose-400/10 text-rose-100"
              }`}
            >
              {isOnline ? "Online" : "Offline"}
            </span>
          </div>
          <AppearanceToggles />
        </div>
      </div>
    </header>
  );
}
