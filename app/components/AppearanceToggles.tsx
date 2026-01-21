"use client";

import { useEffect, useState } from "react";

const CONTRAST_KEY = "invoiceforge-contrast";

export default function AppearanceToggles() {
  const [isContrast, setIsContrast] = useState(false);

  useEffect(() => {
    const storedContrast = window.localStorage.getItem(CONTRAST_KEY);

    const nextContrast = storedContrast ? storedContrast === "on" : false;

    setIsContrast(nextContrast);

    document.documentElement.classList.toggle("contrast", nextContrast);
  }, []);

  const toggleContrast = () => {
    const next = !isContrast;
    setIsContrast(next);
    document.documentElement.classList.toggle("contrast", next);
    window.localStorage.setItem(CONTRAST_KEY, next ? "on" : "off");
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={toggleContrast}
        className="rounded-full border border-slate-300/30 px-4 py-2 text-xs uppercase tracking-[0.2em] text-slate-100 transition hover:border-emerald-300/70 hover:text-emerald-100"
      >
        {isContrast ? "Contrast On" : "Contrast"}
      </button>
    </div>
  );
}
