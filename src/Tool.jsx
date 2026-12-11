import { useEffect, useRef, useState } from 'react';
import { Box, ClipboardList, Download, Package, Printer, RefreshCw, Upload } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card.jsx';
import { Badge } from './components/ui/badge.jsx';
import BackFab from './components/BackFab.jsx';

const KEY = 'sellerOrderSync.v1';
function money(n) { return `₱${Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`; }
function slug(v) { return String(v || '').toLowerCase().replace(/[^a-z]/g, ''); }
function splitLine(line) {
  const out = []; let cur = ''; let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else inQ = false; } else cur += ch; }
    else if (ch === '"') inQ = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur); return out;
}
function downloadCSV(name, rows) {
  const csv = rows.map((r) => r.map((c) => {
    const v = String(c == null ? '' : c);
    return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  }).join(',')).join('\r\n');
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
function sample() {
  return {
    inventory: [
      { sku: 'TSH-ORG-M', name: 'Organic Cotton Tee (M)', stock: 42, reorderAt: 10 },
      { sku: 'TSH-ORG-L', name: 'Organic Cotton Tee (L)', stock: 8, reorderAt: 10 },
      { sku: 'MUG-11OZ', name: 'Ceramic Mug 11oz', stock: 3, reorderAt: 10 },
      { sku: 'TOT-CNV', name: 'Canvas Tote Bag', stock: 65, reorderAt: 15 },
      { sku: 'CAP-BLK', name: 'Black Cap', stock: 21, reorderAt: 10 },
      { sku: 'NTB-A5', name: 'Recycled Notebook A5', stock: 120, reorderAt: 25 },
    ],
    orders: [
      { id: 'SH-884120', platform: 'Shopee', buyer: 'J. Santos', sku: 'TSH-ORG-M', qty: 2, amount: 1198, courier: 'J&T Express', tracking: '', status: 'new' },
      { id: 'LZ-552310', platform: 'Lazada', buyer: 'M. Aquino', sku: 'MUG-11OZ', qty: 4, amount: 1796, courier: 'Flash Express', tracking: '', status: 'new' },
      { id: 'SH-884007', platform: 'Shopee', buyer: 'R. Villanueva', sku: 'TOT-CNV', qty: 1, amount: 549, courier: 'J&T Express', tracking: '', status: 'new' },
      { id: 'TK-901122', platform: 'TikTok Shop', buyer: 'A. Lim', sku: 'TSH-ORG-L', qty: 3, amount: 1797, courier: 'SPX Express', tracking: 'SPXPH22110045', status: 'packed' },
      { id: 'SH-883540', platform: 'Shopee', buyer: 'C. Reyes', sku: 'NTB-A5', qty: 5, amount: 1245, courier: 'J&T Express', tracking: 'JTEXP0098123', status: 'shipped' },
      { id: 'LZ-551802', platform: 'Lazada', buyer: 'K. Dela Cruz', sku: 'CAP-BLK', qty: 2, amount: 1398, courier: 'Flash Express', tracking: 'FLEX-778120', status: 'delivered' },
    ],
  };
}
function loadInitial() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const arr = JSON.parse(raw); if (arr && arr.inventory && arr.orders) return arr; }
  } catch { /* fall through */ }
  return null;
}
const PLAT_STYLE = {
  shopee: 'bg-[#ee4d2d] text-white',
  lazada: 'bg-[#13137a] text-white',
  tiktokshop: 'bg-[#161823] text-white',
};

export default function Tool() {
  const [state, setState] = useState(() => loadInitial() || sample());
  const [statusMsg, setStatusMsg] = useState('');
  const fileRef = useRef(null);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } }, [state]);

  const invOf = (sku) => state.inventory.find((i) => i.sku === sku) || null;
  const orderRank = { new: 0, packed: 1, shipped: 2, delivered: 3 };
  const orders = state.orders.slice().sort((a, b) => (orderRank[a.status] ?? 9) - (orderRank[b.status] ?? 9));
  const toPack = state.orders.filter((o) => o.status === 'new').length;
  const packedCount = state.orders.filter((o) => o.status === 'packed').length;
  const shippedCount = state.orders.filter((o) => o.status === 'shipped' || o.status === 'delivered').length;
  const lowCount = state.inventory.filter((i) => i.stock <= i.reorderAt).length;

  function updateOrder(id, fn) {
    setState((prev) => ({ ...prev, orders: prev.orders.map((o) => (o.id === id ? fn(o) : o)) }));
  }
  function packOrder(o) {
    const inv = invOf(o.sku);
    if (!inv) { setStatusMsg(`Cannot pack ${o.id}. SKU ${o.sku} is not in inventory.`); return; }
    if (inv.stock < o.qty) {
      setStatusMsg(`Packing blocked for ${o.id}. Only ${inv.stock} × ${o.sku} in stock, needs ${o.qty}. Restock or edit inventory below.`);
      return;
    }
    setState((prev) => ({
      inventory: prev.inventory.map((i) => (i.sku === o.sku ? { ...i, stock: i.stock - o.qty } : i)),
      orders: prev.orders.map((x) => (x.id === o.id ? { ...x, status: 'packed' } : x)),
    }));
    setStatusMsg(`Packed ${o.id}. Stock for ${o.sku} is now ${inv.stock - o.qty}. Add the tracking number and mark shipped when the courier collects it.`);
  }
  function shipOrder(o) {
    const input = document.querySelector(`.track-input[data-id="${CSS.escape(o.id)}"]`);
    const tracking = input ? input.value.trim() : o.tracking;
    if (!tracking) { setStatusMsg(`Tracking number needed first. Type it in the courier column for ${o.id}, then mark shipped.`); return; }
    updateOrder(o.id, (x) => ({ ...x, tracking, status: 'shipped' }));
    setStatusMsg(`${o.id} shipped via ${o.courier} (${tracking}). Copy the buyer message from the row.`);
  }
  async function copyMessage(o) {
    const msg = `Hi ${o.buyer}! Your order ${o.id} has shipped via ${o.courier}. Tracking no.: ${o.tracking || 'to follow'}. Thank you for ordering — please confirm once it arrives. — Shop`;
    try {
      await navigator.clipboard.writeText(msg);
      setStatusMsg(`Buyer message copied for ${o.id}.`);
    } catch {
      setStatusMsg(`Copy blocked. Message: ${msg}`);
    }
  }
  function onImport(ev) {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || '').split(/\r\n|\n|\r/).filter((l) => l.trim() !== '');
      if (lines.length < 2) { setStatusMsg('No data rows. Expected a header row plus order lines.'); return; }
      const head = splitLine(lines[0]).map((h) => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
      const idx = (names) => head.findIndex((h) => names.includes(h));
      const cId = idx(['orderid', 'order', 'id']);
      const cPl = idx(['platform']);
      const cBu = idx(['buyer', 'customer', 'name']);
      const cSk = idx(['sku', 'item', 'product']);
      const cQt = idx(['qty', 'quantity']);
      const cAm = idx(['amount', 'total', 'price']);
      const cCo = idx(['courier', 'carrier']);
      if (cId < 0 || cSk < 0) { setStatusMsg('Missing columns. Need at least order_id and sku headers.'); return; }
      const added = []; let dup = 0; let bad = 0;
      const working = state.orders.slice();
      lines.slice(1).forEach((line) => {
        const c = splitLine(line);
        const g = (i) => (i < 0 ? '' : String(c[i] || '').trim());
        const o = {
          id: g(cId), platform: g(cPl) || 'Manual', buyer: g(cBu) || '—', sku: g(cSk),
          qty: Math.max(1, parseInt(g(cQt), 10) || 1), amount: parseFloat(g(cAm)) || 0,
          courier: g(cCo) || '—', tracking: '', status: 'new',
        };
        if (!o.id || !o.sku) { bad++; return; }
        if (working.some((x) => x.id === o.id)) { dup++; return; }
        working.push(o); added.push(o);
      });
      setState((prev) => ({ ...prev, orders: working }));
      setStatusMsg(`Imported ${added.length} order(s); skipped ${dup} duplicate(s)${bad ? ` and ${bad} unreadable row(s)` : ''}. Unknown SKUs are flagged in the queue.`);
    };
    reader.onerror = () => setStatusMsg('Could not read that file.');
    reader.readAsText(file);
    ev.target.value = '';
  }

  const inputCls = 'rounded-lg border border-line bg-surface px-3 py-2.5 text-[15px] text-ink w-full';

  return (
    <div className="md:grid md:grid-cols-[250px_minmax(0,1fr)] md:min-h-screen">
      <aside className="bg-side flex flex-col gap-2 p-5 text-slate-300 md:sticky md:top-0 md:h-screen max-md:py-4" aria-label="Order Sync">
        <div className="flex items-center gap-3 text-white">
          <span className="grid size-9 place-items-center rounded-lg bg-brand text-white" aria-hidden="true"><Box className="size-5" /></span>
          <span><b className="block font-display text-lg leading-tight tracking-tight">Order Sync</b><small className="text-slate-400">Marketplace seller</small></span>
        </div>
        <nav className="mt-6 flex gap-1 max-md:flex-row max-md:overflow-x-auto md:grid" aria-label="App">
          <a href="#packing" className="flex items-center gap-2.5 whitespace-nowrap rounded-lg bg-brand px-3 py-2.5 text-sm font-semibold text-white"><ClipboardList className="size-4" aria-hidden="true" />Packing queue</a>
          <a href="#inventory" className="flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-white/10 hover:text-white"><Package className="size-4" aria-hidden="true" />Inventory</a>
        </nav>
        <div className="mt-auto flex items-center gap-3 border-t border-white/10 pt-4 text-white max-md:hidden">
          <span className="grid size-9 place-items-center rounded-full bg-brand text-[13px] font-extrabold" aria-hidden="true">GB</span>
          <span><b className="block text-sm">Gerome Blanco</b><small className="text-slate-400">Owner</small></span>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-end px-[var(--gutter)] pt-5">
          <span className="text-[13px] font-bold text-muted" aria-label="Today">
            {new Date().toLocaleDateString('en-PH', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </header>

        <main className="mx-auto w-full max-w-[1220px] px-[var(--gutter)] pb-16">
          <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand">Software &amp; Automation · Ecommerce Ops</p>
          <h1 className="mt-2 font-display text-[clamp(1.55rem,3vw,2.15rem)] font-extrabold leading-[1.08] tracking-tight">Seller Order Sync</h1>
          <p className="mt-2.5 max-w-[64ch] text-muted">Every marketplace order in one packing queue. Stock is checked before you pack so you never oversell, courier tracking is recorded in one place, and the buyer message is drafted for you.</p>

          <Card className="mt-7 scroll-mt-5" id="tool-anchor">
            <CardHeader>
              <CardTitle>Orders &amp; stock</CardTitle>
              <p className="text-[13.5px] text-muted">Start from the sample shop, or import orders CSV with columns <code className="rounded bg-thead px-1.5 py-px font-mono text-xs">order_id, platform, buyer, sku, qty, amount, courier</code>. Stock levels are editable below — packing an order deducts stock immediately.</p>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2.5">
                <Button variant="outline" onClick={() => fileRef.current && fileRef.current.click()}><Upload aria-hidden="true" /> Import orders CSV</Button>
                <input ref={fileRef} id="csv-input" type="file" accept=".csv,text/csv" className="sr-only" aria-label="Import orders CSV" onChange={onImport} />
                <Button variant="outline" onClick={() => downloadCSV('seller-orders.csv', [['order_id', 'platform', 'buyer', 'sku', 'qty', 'amount', 'courier', 'tracking', 'status']].concat(state.orders.map((o) => [o.id, o.platform, o.buyer, o.sku, o.qty, Number(o.amount).toFixed(2), o.courier, o.tracking, o.status])))}><Download aria-hidden="true" /> Export orders CSV</Button>
                <Button variant="outline" onClick={() => { setState(sample()); setStatusMsg('Sample shop restored.'); }}><RefreshCw aria-hidden="true" /> Reset sample shop</Button>
              </div>
              <p className="mt-3.5 text-sm font-semibold text-muted" role="status" aria-live="polite">
                {statusMsg || 'Sample shop loaded. Try packing order LZ-552310 — it needs 4 mugs but only 3 are in stock, so packing is blocked until you restock. SH-884120 packs cleanly.'}
              </p>
            </CardContent>
          </Card>

          <section className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4" aria-label="Shop totals">
            {[
              ['kpi-topack', toPack, 'Orders to pack'],
              ['kpi-packed', packedCount, 'Packed, awaiting courier'],
              ['kpi-shipped', shippedCount, 'Shipped (with tracking)'],
              ['kpi-low', lowCount, 'SKUs low on stock'],
            ].map(([id, val, label]) => (
              <div key={id} className="rounded-xl border border-line border-t-[3px] border-t-brand bg-surface p-4">
                <p id={id} className="font-display text-[clamp(1.35rem,2.6vw,1.95rem)] font-extrabold leading-tight tabular-nums">{val}</p>
                <p className="mt-1.5 text-[12.5px] text-muted">{label}</p>
              </div>
            ))}
          </section>

          <section className="mt-9 scroll-mt-5" id="packing" aria-labelledby="orders-title">
            <div className="flex flex-wrap items-end justify-between gap-3.5">
              <h2 id="orders-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">Packing queue</h2>
              <Button variant="outline" size="sm" onClick={() => window.print()}><Printer aria-hidden="true" /> Print packing list</Button>
            </div>
            <p className="mt-1.5 max-w-[62ch] text-sm text-muted">Pack checks stock first — if stock is short, packing is blocked and the shortage is named. Add a tracking number, hit Ship, and copy the buyer message.</p>
            <div className="mt-4 overflow-auto rounded-xl border border-line bg-surface shadow-sm">
              <table className="w-full min-w-[900px] border-collapse text-sm tabular-nums">
                <thead><tr className="bg-thead text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="px-3.5 py-2.5 font-extrabold">Order</th><th className="px-3.5 py-2.5 font-extrabold">Buyer</th><th className="px-3.5 py-2.5 font-extrabold">Item</th>
                  <th className="px-3.5 py-2.5 text-right font-extrabold">Qty</th><th className="px-3.5 py-2.5 text-right font-extrabold">Amount</th>
                  <th className="px-3.5 py-2.5 font-extrabold">Courier / Tracking</th><th className="px-3.5 py-2.5 font-extrabold">Status</th><th className="px-3.5 py-2.5"><span className="sr-only">Actions</span></th>
                </tr></thead>
                <tbody id="orders-body">
                  {orders.length ? orders.map((o) => {
                    const inv = invOf(o.sku);
                    const short = inv && inv.stock < o.qty;
                    const platSlug = slug(o.platform);
                    return (
                      <tr key={o.id} className="border-t border-line hover:bg-black/[0.035]">
                        <td className="whitespace-nowrap px-3.5 py-2.5"><b>{o.id}</b><br />
                          <span className={`mt-1 inline-block rounded-md px-2 py-0.5 text-[11.5px] font-extrabold ${PLAT_STYLE[platSlug] || 'bg-slate-500 text-white'}`}>{o.platform}</span>
                        </td>
                        <td className="px-3.5 py-2.5">{o.buyer}</td>
                        <td className="px-3.5 py-2.5">{o.sku}
                          {inv
                            ? <><br /><span className="text-xs text-muted">{inv.name} · stock {inv.stock}</span></>
                            : <><br /><Badge tone="hot">Unknown SKU</Badge></>}
                          {short && <><br /><Badge tone="hot">Short by {o.qty - inv.stock}</Badge></>}
                        </td>
                        <td className="px-3.5 py-2.5 text-right">{o.qty}</td>
                        <td className="px-3.5 py-2.5 text-right">{money(o.amount)}</td>
                        <td className="px-3.5 py-2.5">{o.courier}<br />
                          {(o.status === 'new' || o.status === 'packed')
                            ? <input className="track-input mt-1 w-[170px] rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[13.5px] text-ink" data-id={o.id} defaultValue={o.tracking || ''} placeholder="Tracking no." aria-label={`Tracking number for ${o.id}`}
                                onChange={(e) => updateOrder(o.id, (x) => ({ ...x, tracking: e.target.value.trim() }))} />
                            : (o.tracking || '—')}
                        </td>
                        <td className="px-3.5 py-2.5">
                          {o.status === 'new' && <Badge tone="hot">To pack</Badge>}
                          {o.status === 'packed' && <Badge>Packed</Badge>}
                          {o.status === 'shipped' && <Badge tone="solid">Shipped</Badge>}
                          {o.status === 'delivered' && <Badge tone="solid">Delivered</Badge>}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="flex flex-wrap gap-2">
                            {o.status === 'new' && <Button size="sm" onClick={() => packOrder(o)}>Pack order</Button>}
                            {o.status === 'packed' && <>
                              <Button size="sm" onClick={() => shipOrder(o)}>Mark shipped</Button>
                              <Button variant="outline" size="sm" onClick={() => copyMessage(o)}>Copy buyer message</Button>
                            </>}
                            {o.status === 'shipped' && <>
                              <Button variant="outline" size="sm" onClick={() => { updateOrder(o.id, (x) => ({ ...x, status: 'delivered' })); setStatusMsg(`${o.id} marked delivered.`); }}>Mark delivered</Button>
                              <Button variant="outline" size="sm" onClick={() => copyMessage(o)}>Copy buyer message</Button>
                            </>}
                            {o.status === 'delivered' && <Badge tone="solid">Done</Badge>}
                          </div>
                        </td>
                      </tr>
                    );
                  }) : <tr><td colSpan={8} className="px-4 py-7 text-center text-muted">No orders yet — import a CSV or reset the sample shop.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-9 scroll-mt-5" id="inventory" aria-labelledby="stock-title">
            <h2 id="stock-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">Inventory</h2>
            <p className="mt-1.5 text-sm text-muted">Edit any stock count and it saves. “Low” means at or below the reorder point.</p>
            <div className="mt-4 overflow-auto rounded-xl border border-line bg-surface shadow-sm">
              <table className="w-full min-w-[560px] border-collapse text-sm tabular-nums">
                <thead><tr className="bg-thead text-left text-[11px] uppercase tracking-wider text-muted">
                  <th className="px-3.5 py-2.5 font-extrabold">SKU</th><th className="px-3.5 py-2.5 font-extrabold">Product</th><th className="px-3.5 py-2.5 text-right font-extrabold">Stock</th><th className="px-3.5 py-2.5 text-right font-extrabold">Reorder at</th><th className="px-3.5 py-2.5 font-extrabold">State</th>
                </tr></thead>
                <tbody id="stock-body">
                  {state.inventory.map((inv) => {
                    const low = inv.stock <= inv.reorderAt;
                    return (
                      <tr key={inv.sku} className="border-t border-line hover:bg-black/[0.035]">
                        <td className="px-3.5 py-2.5"><b>{inv.sku}</b></td>
                        <td className="px-3.5 py-2.5">{inv.name}</td>
                        <td className="px-3.5 py-2.5 text-right">
                          <input type="number" min="0" value={inv.stock} data-sku={inv.sku} aria-label={`Stock for ${inv.sku}`}
                            onChange={(e) => {
                              const v = parseInt(e.target.value, 10);
                              if (Number.isFinite(v) && v >= 0) setState((prev) => ({ ...prev, inventory: prev.inventory.map((i) => (i.sku === inv.sku ? { ...i, stock: v } : i)) }));
                            }}
                            className="w-[76px] rounded-lg border border-line bg-surface px-2 py-1.5 text-right text-ink" />
                        </td>
                        <td className="px-3.5 py-2.5 text-right">{inv.reorderAt}</td>
                        <td className="px-3.5 py-2.5">{low ? <Badge tone="hot">Low — restock</Badge> : <Badge tone="solid">OK</Badge>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="mt-12 border-t border-line pt-8 pb-12 text-[13px] text-muted">
            <p>Sample shop, products and buyers are fictional. Orders and stock are stored only in this browser (localStorage). Built by Gerome Blanco · Software &amp; Automation Engineer.</p>
          </footer>
        </main>
      </div>
      <BackFab />
    </div>
  );
}
