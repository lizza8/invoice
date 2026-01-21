import { InvoiceAction, InvoiceItem, InvoiceState, InvoiceTotals, SavedInvoice } from "./types";
import { defaultCategories } from "./demoData";

const DISCOUNT_TIERS = [
  { min: 150, rate: 0.15, label: "Tier 15%" },
  { min: 50, rate: 0.1, label: "Tier 10%" }
];

const PROMO_CODES: Record<string, { rate: number; label: string }> = {
  NEON10: { rate: 0.05, label: "Promo 5%" },
  HACK20: { rate: 0.1, label: "Promo 10%" }
};

const roundMoney = (value: number) => Math.round(value * 100) / 100;

export const createEmptyItem = (): InvoiceItem => ({
  id: `item-${crypto.randomUUID()}`,
  name: "",
  quantity: 1,
  price: 0,
  category: "electronics"
});

export const initialState: InvoiceState = {
  items: [createEmptyItem()],
  categories: defaultCategories,
  taxEnabled: true,
  promoCode: "",
  currency: "USD",
  savedInvoices: [],
  notes: "",
  client: {
    name: "",
    email: "",
    company: ""
  }
};

export const invoiceReducer = (state: InvoiceState, action: InvoiceAction): InvoiceState => {
  switch (action.type) {
    case "add_item":
      return { ...state, items: [...state.items, createEmptyItem()] };
    case "update_item":
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.id ? { ...item, [action.field]: action.value } : item
        )
      };
    case "remove_item":
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.id)
      };
    case "add_category":
      if (state.categories.find((category) => category.name === action.name)) {
        return state;
      }
      return {
        ...state,
        categories: [...state.categories, { name: action.name, taxRate: 5 }]
      };
    case "update_category_rate":
      return {
        ...state,
        categories: state.categories.map((category) =>
          category.name === action.name ? { ...category, taxRate: action.taxRate } : category
        )
      };
    case "set_promo":
      return { ...state, promoCode: action.value };
    case "set_currency":
      return { ...state, currency: action.value };
    case "set_notes":
      return { ...state, notes: action.value };
    case "set_client":
      return {
        ...state,
        client: {
          ...state.client,
          [action.field]: action.value
        }
      };
    case "set_tax_enabled":
      return { ...state, taxEnabled: action.value };
    case "load_saved":
      return { ...state, savedInvoices: action.invoices };
    case "save_invoice":
      return { ...state, savedInvoices: [action.invoice, ...state.savedInvoices] };
    case "update_invoice":
      return {
        ...state,
        savedInvoices: state.savedInvoices.map((invoice) =>
          invoice.invoiceNumber === action.invoice.invoiceNumber ? action.invoice : invoice
        )
      };
    case "set_items":
      return { ...state, items: action.items };
    case "load_demo":
      return {
        ...state,
        items: action.items,
        savedInvoices: action.invoices,
        client: action.client
      };
    default:
      return state;
  }
};

export const buildTotals = (
  items: InvoiceItem[],
  categories: InvoiceState["categories"],
  promoCode: string,
  taxEnabled: boolean
): InvoiceTotals => {
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);

  const tier = DISCOUNT_TIERS.find((tierOption) => subtotal >= tierOption.min);
  const tierDiscount = tier ? subtotal * tier.rate : 0;

  const promo = PROMO_CODES[promoCode.toUpperCase()];
  const promoDiscount = promo ? subtotal * promo.rate : 0;

  const discount = tierDiscount + promoDiscount;
  const discountLabel = [tier?.label, promo?.label].filter(Boolean).join(" + ") || null;

  const tax = taxEnabled
    ? items.reduce((sum, item) => {
        const category = categories.find((entry) => entry.name === item.category);
        const rate = category ? category.taxRate : 0;
        return sum + item.quantity * item.price * (rate / 100);
      }, 0)
    : 0;

  const total = subtotal - discount + tax;

  return {
    subtotal: roundMoney(subtotal),
    discount: roundMoney(discount),
    tax: roundMoney(tax),
    total: roundMoney(total),
    discountLabel
  };
};

export const generateInvoiceNumber = () => {
  const stamp = Date.now().toString().slice(-5);
  const shard = Math.floor(Math.random() * 90 + 10).toString();
  return `IF-${stamp}-${shard}`;
};

export const buildInvoice = (
  state: InvoiceState,
  totals: InvoiceTotals
): SavedInvoice => ({
  invoiceNumber: generateInvoiceNumber(),
  createdAt: new Date().toISOString(),
  items: state.items,
  totals,
  promoCode: state.promoCode || undefined,
  currency: state.currency,
  client: state.client,
  status: "Unpaid",
  notes: state.notes || undefined
});
