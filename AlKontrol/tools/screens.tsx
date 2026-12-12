import fs from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { InvoiceTable, type InvoiceRow } from "../../src/components/invoice-table";
import { Badge, Card, PageHeader } from "../../src/components/ui";
const out = process.argv[2];
const css = fs.readFileSync(process.argv[3], "utf8");
const base = { id: "x", currency: "QAR", due_at: "2026-12-15T18:00:00Z", rosaryId: "r", buyerId: "b" };
const older: InvoiceRow[] = [
  { ...base, id: "2", invoice_no: "INV-2026-0041", amount_minor: 85000, paid_minor: 85000, status: "paid", serial: "Q7P4LM", buyerName: "سالم" },
  { ...base, id: "3", invoice_no: "INV-2026-0040", amount_minor: 230000, paid_minor: 0, status: "open", serial: "K7M2QX", buyerName: "بو خالد" },
];
const sale = (status: string, paid: number): InvoiceRow => ({ ...base, id: "1", invoice_no: "INV-2026-0042", amount_minor: 150000, paid_minor: paid, status, serial: "AB1234", buyerName: "عبدالله", viaWhatsApp: true });
const page = (body: React.ReactNode) => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}</style>
<style>@font-face{font-family:"IBM Plex Sans Arabic";font-weight:400;src:url(/home/user/al-control-short/assets/ibm-plex-sans-arabic-arabic-400-normal.woff2)}@font-face{font-family:"IBM Plex Sans Arabic";font-weight:700;src:url(/home/user/al-control-short/assets/ibm-plex-sans-arabic-arabic-700-normal.woff2)}@font-face{font-family:"IBM Plex Sans Arabic";font-weight:400;src:url(/home/user/al-control-short/assets/ibm-plex-sans-arabic-latin-400-normal.woff2);unicode-range:U+0000-024F}@font-face{font-family:"IBM Plex Sans Arabic";font-weight:700;src:url(/home/user/al-control-short/assets/ibm-plex-sans-arabic-latin-700-normal.woff2);unicode-range:U+0000-024F}
html,body{font-family:"IBM Plex Sans Arabic",sans-serif!important}</style></head><body><main class="mx-auto max-w-6xl px-4 py-5" id="root">${renderToStaticMarkup(<>{body}</>)}</main></body></html>`;
const inv = (row: InvoiceRow) => (<><PageHeader title="الفواتير"><a className="rounded-full border border-border bg-surface px-4 py-2 text-sm">تذكيرات الدفع</a></PageHeader>
  <Card><InvoiceTable slug="h" rows={[row, ...older]} timezone="Asia/Qatar" digits="latn" houseName="مزاد السبحة الذهبية" country="QA" /></Card></>);
fs.writeFileSync(`${out}/ui_sale.html`, page(inv(sale("open", 0))));
fs.writeFileSync(`${out}/ui_paid.html`, page(inv(sale("paid", 150000))));
const rem = (sent: boolean) => (<><PageHeader title="تذكيرات الدفع" />
  <Card className="space-y-3"><div className="flex flex-wrap items-center gap-x-3 gap-y-1">
    <span className="ltr font-mono text-lg font-bold text-brand">K7M2QX</span>
    <span className="ltr font-mono text-sm text-brand">INV-2026-0040</span>
    {sent ? <Badge tone="success">أُرسل تلقائياً</Badge> : <Badge tone="warning">تذكير رقم 1</Badge>}
    <Badge tone="danger">متأخرة 2 يوم</Badge></div>
    <div className="text-sm"><span className="font-medium">بو خالد</span> · <bdi dir="ltr">+974 5555 0101</bdi> · المتبقي <span className="font-bold">2,300.00 ر.ق</span></div>
  </Card></>);
fs.writeFileSync(`${out}/ui_rem.html`, page(rem(false)));
fs.writeFileSync(`${out}/ui_rem_sent.html`, page(rem(true)));
console.log("ok");
