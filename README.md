# Seller Order Sync

One packing queue for Shopee, Lazada and TikTok Shop orders: stock is checked before you pack (short stock blocks the pack), courier tracking is captured once, and the buyer message is drafted for you.

- **Landing page:** [`dist/index.html`](dist/index.html)
- **App:** [`index.html`](index.html)
- **Non-technical user guide:** [`docs/USER-GUIDE.md`](docs/USER-GUIDE.md)
- **Technical documentation:** [`docs/TECHNICAL.md`](docs/TECHNICAL.md)

## Quick start

1. Open `index.html` — a fictional sample shop (6 SKUs, 6 orders) loads on first visit.
2. **Pack** an order: stock deducts immediately; if stock is short, packing is blocked with the shortage named.
3. Type the tracking number, click **Mark shipped**, then **Copy buyer message**.
4. Import orders CSV (`order_id, platform, buyer, sku, qty, amount, courier`), edit stock counts in Inventory, export the order book, or print the packing list. Data persists in your browser (`localStorage` key `sellerOrderSync.v1`).
