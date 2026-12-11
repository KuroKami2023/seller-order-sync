import { ArrowRight, Box, ClipboardList, Download, MessageSquareText, Package, Printer, TriangleAlert } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import BackFab from './components/BackFab.jsx';

function go() { window.location.hash = '#/app'; }

export default function Landing() {
  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-40 bg-[#1a1225]/96 backdrop-blur" aria-label="Product">
        <div className="mx-auto flex w-full max-w-[1180px] items-center gap-6 px-[var(--gutter)] py-3.5">
          <a href="#/" className="inline-flex items-center gap-2.5 font-display text-[1.08rem] font-extrabold tracking-tight text-white">
            <span className="grid size-[34px] place-items-center rounded-lg bg-brand text-white" aria-hidden="true"><Box className="size-[19px]" /></span>Order Sync
          </a>
          <div className="ml-auto hidden items-center gap-6 text-sm font-semibold text-[#c4b8d4] sm:flex">
            <a className="hover:text-white" href="#/docs">Docs</a><a className="hover:text-white" href="#features">Features</a>
            <a className="hover:text-white" href="#how">How it works</a>
            <a className="hover:text-white" href="#problems">The problem</a>
          </div>
          <Button className="ml-auto sm:ml-0" onClick={go}>Pack orders</Button>
        </div>
      </nav>

      <header className="overflow-hidden bg-gradient-to-br from-[#1a1225] via-[#251832] to-[#38162a] pb-20 pt-14 text-[#e9defc]">
        <div className="mx-auto grid w-full max-w-[1180px] items-center gap-11 px-[var(--gutter)] lg:grid-cols-[1.05fr_1.1fr]">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#ff9c85]">For marketplace sellers</p>
            <h1 className="mt-3.5 font-display text-[clamp(2.1rem,4.8vw,3.5rem)] font-extrabold leading-[1.04] tracking-tight text-white">
              Pack every order. <span className="text-accent">Never oversell.</span>
            </h1>
            <p className="mt-4 max-w-[46ch] text-[#bfa9d9]">Put your Shopee, Lazada and TikTok Shop orders in one packing queue — stock checked before you pack, tracking captured once, buyer message drafted for you.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" onClick={go}>Pack the sample orders</Button>
              <a href="#how" className="inline-flex h-12 items-center rounded-lg border border-white/30 px-6 text-[15px] font-bold text-[#e9defc] hover:bg-white/10">See how it works</a>
            </div>
            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-5" aria-label="Sample shop at a glance">
              <div><dd className="font-display text-xl font-extrabold text-white">6 orders</dd><dd className="text-xs font-semibold text-[#9d8ab5]">in the sample shop</dd></div>
              <div><dd className="font-display text-xl font-extrabold text-white">3 to pack</dd><dd className="text-xs font-semibold text-[#9d8ab5]">waiting right now</dd></div>
              <div><dd className="font-display text-xl font-extrabold text-white">2 low SKUs</dd><dd className="text-xs font-semibold text-[#9d8ab5]">flagged for restock</dd></div>
            </dl>
            <div className="mt-6 flex flex-wrap items-center gap-2.5" aria-label="Supported marketplaces">
              <span className="rounded-md bg-[#ee4d2d] px-3 py-1 text-xs font-extrabold text-white">Shopee</span>
              <span className="rounded-md bg-[#2633c9] px-3 py-1 text-xs font-extrabold text-white">Lazada</span>
              <span className="rounded-md border border-white/30 bg-[#161823] px-3 py-1 text-xs font-extrabold text-white">TikTok Shop</span>
              <span className="text-xs font-semibold text-[#9d8ab5]">Import from any of them as CSV</span>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/20 bg-white shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-line bg-[#efe9f5] px-3.5 py-2.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-[#ee4d2d]" /><span className="size-2.5 rounded-full bg-[#e8b93e]" /><span className="size-2.5 rounded-full bg-[#3aa655]" />
              <span className="ml-2.5 rounded-md border border-line bg-white px-3 py-0.5 text-xs font-semibold text-muted">order sync · packing queue</span>
            </div>
            <img src="assets/seller-order-sync-tool.webp" width="1280" height="800" alt="Order Sync app: packing queue with order statuses, tracking inputs and stock levels" className="block h-auto w-full" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1180px] px-[var(--gutter)]">
        <section id="problems" className="scroll-mt-20 pt-[72px]">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-[#1a1225]">Selling on three apps, packing in chaos</h2>
          <p className="mt-2.5 max-w-[58ch] text-muted">Marketplace dashboards are great at taking orders. They're not built for the back room where you actually pack them.</p>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              [<Box key="i" />, 'You oversold the last mug', 'Stock lives in a spreadsheet nobody updates during a sale. The order confirms, the shelf is empty, the cancellation lands.'],
              [<ClipboardList key="i" />, 'Tracking numbers in three chat apps', 'Couriers, waybills and “shipped na po” screenshots scattered across chats — nobody can answer “where\'s my parcel?” quickly.'],
              [<MessageSquareText key="i" />, '“Asan na po order ko?” — six times today', 'Every buyer asks. Every answer is typed from memory, sometimes with the wrong tracking number.'],
            ].map(([icon, h, p]) => (
              <article key={h} className="rounded-2xl border border-line bg-surface p-6">
                <span className="mb-3.5 grid size-10 place-items-center rounded-[10px] bg-[#fdeee9] text-brand" aria-hidden="true">{icon}</span>
                <h3 className="font-display text-base font-extrabold text-[#1a1225]">{h}</h3>
                <p className="mt-1.5 text-sm text-muted">{p}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="scroll-mt-20 pt-[72px]">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-[#1a1225]">From order notification to doorstep</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              ['STEP 01', 'Orders land in one queue', 'Import orders from any marketplace CSV — platform, buyer, SKU, quantity, courier. Known orders are never imported twice.'],
              ['STEP 02', 'Pack — stock-checked', 'Packing deducts stock instantly. Short on an item? Packing is blocked and you\'re told exactly how many you\'re short.'],
              ['STEP 03', 'Ship & message', 'Paste the tracking number once, mark shipped, and copy the ready-made buyer message with it included.'],
            ].map(([no, h, p]) => (
              <article key={h} className="rounded-2xl bg-[#1a1225] p-6 text-[#e9defc]">
                <p className="font-display text-xs font-extrabold tracking-[0.14em] text-accent">{no}</p>
                <h3 className="mt-2 font-display text-base font-extrabold text-white">{h}</h3>
                <p className="mt-1.5 text-sm text-[#bfa9d9]">{p}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-20 pt-[72px]">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-[#1a1225]">Made for the packing table</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [<Package key="i" />, 'Stock-checked packing', 'Can\'t pack what you don\'t have. Short stock blocks the pack and names the shortage.'],
              [<ClipboardList key="i" />, 'Inventory with reorder alerts', 'Editable stock per SKU, flagged when it drops to your reorder point.'],
              [<Box key="i" />, 'Tracking in one place', 'Courier + tracking number stored on the order itself — no more hunting through chats.'],
              [<MessageSquareText key="i" />, 'Buyer message drafts', 'A polite shipped-message with the tracking number filled in, ready to paste into marketplace chat.'],
              [<Download key="i" />, 'CSV in, CSV out', 'Import orders, export the full order book with statuses and tracking — your records, portable.'],
              [<Printer key="i" />, 'Printable packing list', 'One click prints the queue for the packing table — orders, items, quantities, couriers.'],
            ].map(([icon, h, p]) => (
              <article key={h} className="flex gap-3.5 rounded-2xl border border-line bg-surface p-5">
                <span className="grid size-[38px] flex-none place-items-center rounded-lg bg-[#fdeee9] text-brand" aria-hidden="true">{icon}</span>
                <div><h3 className="text-[0.98rem] font-extrabold text-[#1a1225]">{h}</h3><p className="mt-1 text-[13.5px] text-muted">{p}</p></div>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-[72px] grid items-center gap-6 rounded-3xl bg-gradient-to-br from-[#1a1225] to-[#38162a] p-[clamp(28px,5vw,52px)] text-[#e9defc] lg:grid-cols-[1.4fr_auto]">
          <div>
            <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-white">Try the sample shop</h2>
            <p className="mt-2 max-w-[48ch] text-[#bfa9d9]">One order is deliberately short on stock — try to pack it, get blocked, restock, then ship it with a buyer message.</p>
          </div>
          <Button size="lg" onClick={go}>Pack the sample orders <ArrowRight aria-hidden="true" /></Button>
        </div>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-line pb-14 pt-11 text-[13px] text-muted">
          <span>Order Sync — demo build, fictional sample shop. Marketplace names are the sellers' own channels; this tool is independent.</span>
        </footer>
      </main>
      <BackFab />
    </div>
  );
}
