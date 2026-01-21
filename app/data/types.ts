export type CategoryConfig = {
  name: string;
  taxRate: number;
};

export type InvoiceItem = {
  id: string;
  name: string;
  quantity: number;
  price: number;
  category: string;
};

export type InvoiceTotals = {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  discountLabel: string | null;
};

export type ClientProfile = {
  name: string;
  email: string;
  company: string;
};

export type InvoiceStatus = "Paid" | "Unpaid";

export type SavedInvoice = {
  invoiceNumber: string;
  createdAt: string;
  items: InvoiceItem[];
  totals: InvoiceTotals;
  currency: string;
  promoCode?: string;
  client: ClientProfile;
  status: InvoiceStatus;
  notes?: string;
};

export type InvoiceState = {
  items: InvoiceItem[];
  categories: CategoryConfig[];
  taxEnabled: boolean;
  promoCode: string;
  currency: string;
  savedInvoices: SavedInvoice[];
  notes: string;
  client: ClientProfile;
};

export type InvoiceAction =
  | { type: "add_item" }
  | { type: "update_item"; id: string; field: keyof InvoiceItem; value: string | number }
  | { type: "remove_item"; id: string }
  | { type: "add_category"; name: string }
  | { type: "update_category_rate"; name: string; taxRate: number }
  | { type: "set_promo"; value: string }
  | { type: "set_currency"; value: string }
  | { type: "set_notes"; value: string }
  | { type: "set_client"; field: keyof ClientProfile; value: string }
  | { type: "set_tax_enabled"; value: boolean }
  | { type: "load_saved"; invoices: SavedInvoice[] }
  | { type: "save_invoice"; invoice: SavedInvoice }
  | { type: "update_invoice"; invoice: SavedInvoice }
  | { type: "set_items"; items: InvoiceItem[] }
  | { type: "load_demo"; items: InvoiceItem[]; invoices: SavedInvoice[]; client: ClientProfile };
