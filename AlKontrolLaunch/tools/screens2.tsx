import fs from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RosaryTable, type RosaryRow } from "../../src/components/rosary-table";
import { InvoiceTable, type InvoiceRow } from "../../src/components/invoice-table";
import { Alert, Badge, Card, CardTitle, PageHeader } from "../../src/components/ui";
import { waAr } from "../../src/i18n/whatsapp";
import { arMoney } from "../../src/i18n/ar-money";
const out = process.argv[2];
const css = fs.readFileSync(process.argv[3], "utf8");
const F = "/home/user/al-control-short/AlKontrol/assets/ibm-plex-sans-arabic-";
const page = (body: React.ReactNode, w = 600) => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}</style>
<style>@font-face{font-family:"IBM Plex Sans Arabic";font-weight:400;src:url(${F}arabic-400-normal.woff2)}@font-face{font-family:"IBM Plex Sans Arabic";font-weight:700;src:url(${F}arabic-700-normal.woff2)}@font-face{font-family:"IBM Plex Sans Arabic";font-weight:400;src:url(${F}latin-400-normal.woff2);unicode-range:U+0000-024F}@font-face{font-family:"IBM Plex Sans Arabic";font-weight:700;src:url(${F}latin-700-normal.woff2);unicode-range:U+0000-024F}
html,body{font-family:"IBM Plex Sans Arabic",sans-serif!important;width:${w}px}</style></head><body><main class="mx-auto px-4 py-5" id="root">${renderToStaticMarkup(<>{body}</>)}</main></body></html>`;

// 1) WhatsApp connected (same markup as settings/whatsapp/page.tsx when live)
const wa = (<><PageHeader title={waAr.title} />
  <Alert tone="success" className="mb-6"><strong>{waAr.statusOn}</strong></Alert>
  <Card><CardTitle>{waAr.quick}</CardTitle>
    <dl className="mb-4 grid gap-3 text-sm sm:grid-cols-3">
      <div><dt className="text-muted">{waAr.connectedNumber}</dt><dd className="ltr mt-1 font-medium" dir="ltr">+974 5555 0100</dd></div>
      <div><dt className="text-muted">{waAr.connectedName}</dt><dd className="mt-1 font-medium">مزاد السبحة الذهبية</dd></div>
      <div><dt className="text-muted">{waAr.connectedVia}</dt><dd className="mt-1 font-medium">{waAr.viaEmbedded}<span className="block text-xs font-normal text-muted">{waAr.coexistenceOn}</span></dd></div>
    </dl>
    <div className="rounded-xl border border-border p-4"><label className="flex items-start gap-2 text-sm font-medium"><input type="checkbox" defaultChecked className="mt-0.5 h-5 w-5" />{waAr.autoDocuments}</label>
      <ul className="ms-7 mt-2 list-disc space-y-0.5 text-xs text-muted">{waAr.autoDocumentsList.map((x) => <li key={x}>{x}</li>)}</ul></div>
  </Card></>);
fs.writeFileSync(`${out}/s_wa.html`, page(wa));

// 2) Rosaries list
const r = (id: string, serial: string, title: string, status: string, owner: string, mm: number, n: number, g: number): RosaryRow =>
  ({ id, serial, title, status, deal_type: "sell_order", currency: "QAR", intake_at: "2026-12-14T15:00:00Z", owners: { name: owner }, bead_shape: "round", bead_size_mm: mm, bead_count: n, weight_g: g });
const ros = [r("1", "AB-0012", "كهرمان بلطيقي", "received", "أبو فهد", 14, 33, 52), r("2", "AB-0011", "يسر مطعم فضة", "sold_pending_payment", "سالم", 10, 45, 38),
  r("3", "AB-0010", "فاتوران قديم", "paid_by_buyer", "بو خالد", 16, 33, 71), r("4", "AB-0009", "كوك ألماني", "settled", "عبدالله", 12, 33, 44)];
fs.writeFileSync(`${out}/s_ros.html`, page(<><PageHeader title="المسابيح" /><Card><RosaryTable slug="h" rosaries={ros} timezone="Asia/Qatar" /></Card></>));

// 3) Buyer account (same markup as BuyerBalanceCards)
const base = { currency: "QAR", due_at: "2026-12-15T18:00:00Z", rosaryId: "r", buyerId: "b" };
const rows: InvoiceRow[] = [
  { ...base, id: "1", invoice_no: "INV-2026-0042", amount_minor: 150000, paid_minor: 0, status: "open", serial: "AB-0011", viaWhatsApp: true },
  { ...base, id: "2", invoice_no: "INV-2026-0038", amount_minor: 85000, paid_minor: 85000, status: "paid", serial: "AB-0007", viaWhatsApp: true },
];
const buyer = (<><PageHeader title="سالم" /><Card><CardTitle>{arMoney.balances.buyer}</CardTitle>
  <div className="mb-4 grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-border p-3"><div className="text-sm text-muted">QAR</div>
    <div className="mt-1 text-xl font-bold text-brand">1,500.00 ر.ق</div><div className="text-xs text-muted">1 فاتورة مفتوحة</div></div></div>
  <h3 className="mb-2 font-medium">{arMoney.invoices.buyerInvoices}</h3>
  <InvoiceTable slug="h" rows={rows} timezone="Asia/Qatar" digits="latn" hideBuyer /></Card></>);
fs.writeFileSync(`${out}/s_buyer.html`, page(buyer));
console.log("ok");
