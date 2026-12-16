// The house home screen (src/app/[slug]/(app)/page.tsx) with demo data, for the launch reveal ad.
import fs from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { IconTile } from "../../src/components/app-shell";
import { tenantNav } from "../../src/lib/tenant-nav";
import { PageHeader } from "../../src/components/ui";
import { ar } from "../../src/i18n/ar";
import { roleLabel } from "../../src/i18n/ar-trader";
import { arDashboard as t } from "../../src/i18n/ar-dashboard";
import { fmt } from "../../src/i18n";
import { TILE } from "../../src/lib/dashboard-layout";
import { TileGrid } from "../../src/app/[slug]/(app)/tile-grid";
import type { TileView } from "../../src/lib/dashboard-view";
const out = process.argv[2];
const css = fs.readFileSync(process.argv[3], "utf8");
const F = "/home/user/al-control-short/AlKontrol/assets/ibm-plex-sans-arabic-";
const page = (body: React.ReactNode, w = 600) => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}</style>
<style>@font-face{font-family:"IBM Plex Sans Arabic";font-weight:400;src:url(${F}arabic-400-normal.woff2)}@font-face{font-family:"IBM Plex Sans Arabic";font-weight:700;src:url(${F}arabic-700-normal.woff2)}@font-face{font-family:"IBM Plex Sans Arabic";font-weight:400;src:url(${F}latin-400-normal.woff2);unicode-range:U+0000-024F}@font-face{font-family:"IBM Plex Sans Arabic";font-weight:700;src:url(${F}latin-700-normal.woff2);unicode-range:U+0000-024F}
html,body{font-family:"IBM Plex Sans Arabic",sans-serif!important;width:${w}px}</style></head><body><main class="mx-auto px-4 py-5" id="root">${renderToStaticMarkup(<>{body}</>)}</main></body></html>`;

const slug = "h";
const all = tenantNav(slug, { has: () => true } as unknown as Set<string>, { all: true }).flatMap((g) => g.items);
const quick = (["intake", "board", "sessions", "invoices", "rosaries", "customers", "reports", "daily"] as const).map((k) => all.find((i) => i.icon === k)).filter((i) => !!i).slice(0, 8);
const v = (id: string, o: Partial<TileView>): TileView => ({ id, title: TILE[id].title, icon: TILE[id].icon, href: "#", count: "0", empty: false, unit: t.units[id as keyof typeof t.units] ?? "", totals: [], rows: [], total: 0, ...o });
const views: TileView[] = [
  v("unpaid", { count: "3", totals: ["4,650.00 ر.ق"], rows: [{ key: "1", serial: "AB-0011", rosaryHref: "#", label: "سالم", href: "#", amount: "1,500.00 ر.ق" }, { key: "2", serial: "AB-0006", rosaryHref: "#", label: "بو خالد", href: "#", amount: "2,300.00 ر.ق" }], total: 3 }),
  v("owners", { count: "2", totals: ["2,880.00 ر.ق"], extra: { text: fmt(t.ownersCount, { n: "2" }), tone: "muted" }, rows: [{ key: "3", serial: "AB-0010", rosaryHref: "#", label: "بو خالد", href: "#" }, { key: "4", serial: "AB-0008", rosaryHref: "#", label: "عبدالله", href: "#" }], total: 2 }),
  v("today", { count: "5", totals: ["7,350.00 ر.ق"], rows: [{ key: "5", serial: "AB-0011", rosaryHref: "#", label: "", href: "#" }, { key: "6", serial: "AB-0010", rosaryHref: "#", label: "", href: "#" }], total: 5 }),
  v("stock", { count: "12", totals: [], rows: [{ key: "7", serial: "AB-0012", rosaryHref: "#", label: "", href: "#" }, { key: "8", serial: "AB-0009", rosaryHref: "#", label: "", href: "#" }], total: 12 }),
];
const layout = views.map((x) => ({ id: x.id }));
const home = (<>
  <PageHeader title={`${ar.tenant.welcome} عبدالله`}><span className="text-sm text-muted">{roleLabel("manager")}</span></PageHeader>
  <div className="space-y-6">
    <div className="grid grid-cols-4 gap-2 md:grid-cols-8">
      {quick.map((q) => (
        <a key={q.href} href={q.href} className="flex flex-col items-center gap-1.5 rounded-2xl p-2 text-center text-[12px] font-medium">
          <span className="[&>span]:h-12 [&>span]:w-12 [&>span]:rounded-[14px] [&_svg]:h-6 [&_svg]:w-6"><IconTile icon={q.icon} /></span>
          <span className="leading-tight">{q.label}</span>
        </a>))}
    </div>
    <TileGrid slug={slug} initial={layout} views={views} allowed={layout.map((x) => x.id)} screens={[]} digits="latn" />
  </div></>);
fs.writeFileSync(`${out}/s_home.html`, page(home, 430));
console.log("ok");
