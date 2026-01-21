# InvoiceForge

InvoiceForge is a production-grade, modern invoice system built with **React + Next.js** and **Tailwind CSS**. It is designed for hackathon demos with smooth animations, PDF exports, offline-first behavior, and live analytics.

## Features

- Advanced invoice creation with multi-item support
- Client profiles attached to invoices
- Tiered discounts + promo codes + per-category tax rates
- Real-time totals with inline validation
- Local storage persistence and offline-first behavior
- PDF export + print-ready invoice layout
- Analytics dashboard with charts (Recharts)
- Dark/light mode + high-contrast toggle
- Onboarding walkthrough + sample invoice

## Getting Started

```bash
npm install
npm run dev
```

Then visit `http://localhost:3000`.

## Promo Codes

- `NEON10` → extra 5% discount
- `HACK20` → extra 10% discount

## Demo Data

Click **Load Sample** to preload a sample client, items, and invoice history.

## Exporting

- **Download PDF** exports the invoice preview as a PDF.
- **Print** opens a print-ready invoice layout.
- **Export Dashboard** saves the analytics panel as PNG.

## Project Structure

- `app/page.tsx` — main UI and reducer logic
- `app/components/` — reusable UI components
- `app/data/` — demo data, types, reducer helpers

## Notes

This project uses local storage for persistence and is designed to be fully client-side for fast hackathon demos.
