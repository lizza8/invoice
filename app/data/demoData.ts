import { CategoryConfig, ClientProfile, InvoiceItem, SavedInvoice } from "./types";

export const defaultCategories: CategoryConfig[] = [
  { name: "electronics", taxRate: 8.5 },
  { name: "groceries", taxRate: 3 },
  { name: "services", taxRate: 12 },
  { name: "design", taxRate: 9 },
  { name: "software", taxRate: 7.5 }
];

export const demoItems: InvoiceItem[] = [
  {
    id: "item-1",
    name: "Holo Keyboard",
    quantity: 2,
    price: 45,
    category: "electronics"
  },
  {
    id: "item-2",
    name: "Neon Brand Audit",
    quantity: 1,
    price: 120,
    category: "services"
  },
  {
    id: "item-3",
    name: "Synthwave UI Pack",
    quantity: 3,
    price: 18,
    category: "design"
  }
];

export const demoClient: ClientProfile = {
  name: "Ava Sterling",
  email: "ava@lumenlabs.io",
  company: "Lumen Labs"
};

export const demoInvoices: SavedInvoice[] = [
  {
    invoiceNumber: "IF-2048-A",
    createdAt: new Date().toISOString(),
    currency: "USD",
    promoCode: "NEON10",
    client: demoClient,
    status: "Paid",
    items: [
      {
        id: "demo-1",
        name: "Quantum Headset",
        quantity: 1,
        price: 160,
        category: "electronics"
      },
      {
        id: "demo-2",
        name: "Cityscape Rendering",
        quantity: 1,
        price: 90,
        category: "design"
      }
    ],
    totals: {
      subtotal: 250,
      discount: 37.5,
      tax: 23.5,
      total: 236,
      discountLabel: "Tier 15% + Promo 5%"
    },
    notes: "Thanks for partnering with InvoiceForge."
  }
];
