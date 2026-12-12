import fs from "node:fs/promises";
import path from "node:path";
import { buyerInvoiceHtml } from "../../src/lib/pdf/buyer-invoice";
import { settlementReceiptHtml } from "../../src/lib/pdf/settlement-receipt";
import { intakeReceiptHtml } from "../../src/lib/pdf/intake-receipt";
const dir = process.argv[2];
const icon = await fs.readFile(path.join(process.cwd(), "public", "icons", "icon-512.png")).catch(() => null);
const cover = icon ? `data:image/png;base64,${icon.toString("base64")}` : null;
const brand = { name: "مزاد السبحة الذهبية", contactLines: ["الدوحة", "+974 5555 0000"] };
const tenant = { timezone: "Asia/Qatar", digits: "latn" as const, contact_info: "تحويل بنكي أو نقداً في مقر المزاد" };
const invoice = (status: string, paid: number) => buyerInvoiceHtml({
  invoice: { invoice_no: "INV-2026-0042", currency: "QAR", amount_minor: 150000, paid_minor: paid, status, issued_at: "2026-12-10T18:00:00Z", due_at: "2026-12-13T18:00:00Z", void_reason: null },
  buyer: { name: "عبدالله", phone: "+97455551234" }, rosary: { serial: "AB1234", deal_type: "from_zero" }, cover,
  payments: paid ? [{ amount_minor: paid, method: "bank_transfer", paid_at: "2026-12-11T10:00:00Z", reference: null }] : [], tenant, brand } as any);
const rosary: any = { id: "r", tenant_id: "t", serial: "AB1234", title: null, title_by_ai: false, owner_id: "o", currency: "QAR", deal_type: "from_zero", min_price_minor: null, agreed_price_minor: null, purchase_cost_minor: null, purchased_from: null, purchase_date: null, bead_count: 33, bead_size_mm: "12.50", weight_g: "45.00", length_cm: null, notes: "", status: "in_stock", intake_at: "2026-12-08T12:00:00Z", intake_by: null, created_at: "2026-12-08T12:00:00Z" };
const files: Array<[string, Promise<string>]> = [
  ["invoice.html", invoice("open", 0)], ["receipt.html", invoice("paid", 150000)],
  ["intake.html", intakeReceiptHtml({ rosary, owner: { name: "أبو محمد", phone: "+97455559876" }, photos: cover ? [cover] : [], tenant: { timezone: "Asia/Qatar", digits: "latn", base_commission_bp: 500, partnership_share_bp: 5000, receipt_terms: "" }, brand, trackingUrl: "https://alcontrol.tech/t/x", staffName: "راشد" } as any)],
  ["settlement.html", settlementReceiptHtml({ settlement: { settlement_no: "STL-2026-0007", currency: "QAR", total_minor: 142500, method: "bank_transfer", reference: null, notes: null, paid_at: "2026-12-12T12:00:00Z", reversed_at: null, reversal_reason: null }, owner: { name: "أبو محمد", phone: "+97455559876" }, accountName: "بنك قطر الوطني",
    lines: [{ serial: "AB1234", recorded_at: "2026-12-10T18:00:00Z", deal_type: "from_zero", currency: "QAR", sale_price_minor: 150000, agreed_price_minor: null, base_commission_bp: 500, partnership_share_bp: 5000, commission_minor: 7500, owner_net_minor: 142500 }], remaining: [], tenant, brand } as any)],
];
for (const [n, h] of files) await fs.writeFile(path.join(dir, n), await h);
console.log("docs ok");
