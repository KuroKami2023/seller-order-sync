# SellerHub (Seller Order Sync) — Technical Documentation

## Purpose

A single-file, browser-local order queue for marketplace sellers: orders from Shopee/Lazada/TikTok Shop (imported as CSV) are packed against live inventory with a hard stock check, shipped with recorded tracking, and messaged to buyers from a generated template. It models the daily back-room workflow that marketplace dashboards don't cover.

## Architecture

- **Form factor:** one static HTML file (`index.html`), vanilla HTML/CSS/JavaScript, no backend, no network calls, no marketplace API keys.
- **State:** `{ inventory[], orders[] }` in memory, persisted to `localStorage` under `sellerOrderSync.v1`; seeded with a fictional sample shop on first load. `Reset sample shop` re-seeds.
- **Rendering:** full re-render of queue, inventory, and KPIs on every mutation. Order status order (`new → packed → shipped → delivered`) drives queue sorting.
- **Styling:** plum sidebar app shell (SellerHub brand) collapsing to a top bar under 900px; per-platform badge classes (`plat-shopee/lazada/tiktokshop`) derived from the platform string at render time.

## Data model

```json
{ "id": "SH-884120", "platform": "Shopee", "buyer": "J. Santos", "sku": "TSH-ORG-M",
  "qty": 2, "amount": 1198, "courier": "J&T Express", "tracking": "", "status": "new" }
{ "sku": "MUG-11OZ", "name": "Ceramic Mug 11oz", "stock": 3, "reorderAt": 10 }
```

Statuses: `new | packed | shipped | delivered`. Inventory is keyed by SKU; orders reference SKUs and are flagged `Unknown SKU` when unmatched.

## Core logic

### Stock-checked packing
`Pack order` looks up the SKU: unknown SKU → blocked with a named reason; `stock < qty` → blocked with the exact shortage (“Only 3 × MUG-11OZ in stock, needs 4”); otherwise stock deducts and status becomes `packed`. This is the central invariant — inventory can never go negative through packing.

### Shipping & messaging
Tracking is entered per row and persisted on `change` (and read again at ship time, so an un-blurred value still counts). Shipping without a tracking number is refused with guidance. The buyer message is a template filled with buyer, order ID, courier and tracking, copied via the Clipboard API with a message-text fallback for clipboard_blocks.

### Inventory edits
Stock inputs commit on `change`, clamp to ≥0, and re-render low-stock state (`stock ≤ reorderAt`) across KPIs, inventory, and queue shortage flags.

### CSV
- **Import:** quote-aware parser, alias headers (`order_id|order|id`, `platform`, `buyer|customer|name`, `sku|item|product`, `qty|quantity`, `amount|total|price`, `courier|carrier`); duplicate order IDs skipped and counted; unreadable rows counted.
- **Export:** full order book with statuses/tracking via `Blob` download. **Print packing list** uses a print stylesheet (chrome hidden).

## Sample data

Six SKUs and six orders across three platforms and all four statuses, including a deliberately un-packable order (4 mugs needed, 3 in stock) so the guard is demonstrable in seconds.

## Verification

Playwright end-to-end: short-stock pack blocked with named shortage → restock mug inventory 3→20 via the stock input → pack succeeds and deducts 20→16 → tracking entry + ship → buyer-message copy feedback → export contains shipped order with tracking → persistence across reload. Plus syntax, HTTP-serving, and mobile-overflow checks. Zero page errors.

## Limitations & extension points

- Single-user browser storage; marketplace connection is CSV-based by design (no API credentials in a demo). Extensions: direct Shopee/Lazada/TikTok API sync, multi-item orders (one row per SKU currently), barcode scan packing, courier rate quoting, and a server-backed shared shop workspace.
