# SellerHub — User Guide (non-technical)

## What this is

SellerHub is a packing-room companion for marketplace sellers. Your Shopee, Lazada and TikTok Shop orders land in one queue; you pack them against your real stock (so you never promise what you don't have), record the tracking number once, and send the buyer a ready-made shipped message.

**Who it's for:** small sellers packing orders themselves, especially in the Philippine marketplace scene (Shopee / Lazada / TikTok Shop, J&T / Flash / SPX couriers).

## The sample shop

Open [`../index.html`](../index.html) and a fictional shop is loaded: 6 products in stock, 6 orders at different stages. **Reset sample shop** (top card) restores it any time.

One order is rigged to teach you the most important rule: order `LZ-552310` needs 4 mugs, but only 3 are in stock.

## Packing an order

1. Find the order in the **Packing queue** — new orders show a *To pack* tag first.
2. Click **Pack order**.
   - If stock is enough, packing succeeds, stock drops by the quantity, and the order becomes *Packed*.
   - If stock is short, packing is **blocked** and SellerHub tells you exactly how many you're short. Restock in the **Inventory** table below (type the new count — it saves when you leave the field), then pack again.
   - Ordering an item with a SKU that isn't in Inventory is also blocked — add the product to Inventory first (or fix the SKU in your import).
3. Type the courier's **tracking number** in the row, then click **Mark shipped**. Shipping without a tracking number is refused — that's deliberate; the tracking number is what buyers ask for.

## Messaging the buyer

After shipping, click **Copy buyer message** on the row. SellerHub writes:

> Hi [buyer]! Your order [ID] has shipped via [courier]. Tracking no.: [number]. Thank you for ordering — please confirm once it arrives. — Shop

Paste it into the marketplace chat. The same button works any time after packing. When the parcel arrives, **Mark delivered** closes the order.

## Inventory

The Inventory table is your source of truth: SKU, product name, current stock (editable), and reorder point. Anything at or below its reorder point is flagged **Low — restock**, and the *SKUs low on stock* counter at the top counts them. Packing deducts stock immediately, so the numbers are always current.

## Bringing in your own orders

**Import orders CSV** accepts columns:

```
order_id,platform,buyer,sku,qty,amount,courier
SH-999001,Shopee,J. Santos,TSH-ORG-M,2,1198,J&T Express
```

Orders already in the queue (same order ID) are skipped and counted. **Export orders CSV** downloads the full order book with statuses and tracking numbers — your record of what shipped.

## Printing the packing list

**Print packing list** (top right of the queue) prints a clean copy for the packing table — app controls hidden, just orders and items.

## Good to know

- **Everything stays in this browser.** No account, no marketplace login, no uploads. Clearing browser data wipes the shop — export the CSV if you need a backup.
- **Stock never goes negative through packing.** If the numbers say you can't pack it, you really can't — that's the point.
- **Tracking saves as you type it** (when you leave the field); you can also just type it and hit *Mark shipped* — SellerHub reads the field either way.

## FAQ

**Packing is blocked but I *do* have the items.**
The Inventory count is the truth SellerHub packs against. If the physical shelf disagrees, fix the stock count in Inventory first, then pack.

**I imported orders but one says “Unknown SKU”.**
That SKU isn't in your Inventory yet. Add it (or correct the SKU in your CSV and re-import under a new order ID).

**Can SellerHub pull orders straight from Shopee/Lazada?**
Not in this demo — imports are CSV by design, so no marketplace credentials are ever needed or stored. Export your orders from each seller centre and import them here.
