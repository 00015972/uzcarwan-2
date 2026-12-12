# UZCARWAN

Online paint store for **UZCARWAN** (*Trade · Partnership · Prosperity*): Weber
Ultra acrylic emulsion, alkyd enamel and yacht varnish. The shop is a tenant
of the dukonline.uz ERP: products, prices, stock, categories and customer
accounts come from the dukonline Storefront API. The only thing the site
writes back is an order.

Built with Next.js 16 (App Router), React 19 and CSS Modules. It deploys as a
Cloudflare Worker through OpenNext.

This project started as a copy of the earlier Surxon Weber storefront
(`qurilish_mollari`), restyled with the new logo and a light "Karvon" design.
The two projects are now separate, and changes to one do not reach the other.

## Getting started

```bash
npm ci
cp .env.example .env.local     # then paste the storefront key
npm run dev                    # http://localhost:3000
```

| Variable | Purpose |
| --- | --- |
| `DUKONLINE_API_URL` | `https://api.dukonline.uz/api`. Same host for every tenant. |
| `DUKONLINE_STOREFRONT_KEY` | Selects the tenant (`X-Storefront-Key`). ERP SuperAdmin → organization → Online Store. Server-side only. |
| `SITE_URL` | Optional. The public `https://` address, for link-preview images. |

`.env.local` and `.dev.vars` are git-ignored. Sign-in, account data, orders and
reverse geocoding go through route handlers in `src/app/api/`, so the key
never reaches the browser.

## Scripts

```bash
npm run dev         # dev server
npm run build       # Next.js production build
npm run lint        # eslint
npm run typecheck   # tsc --noEmit
npm test            # node --test over tests/*.test.ts
npm run cf:build    # Worker bundle in .open-next/
npm run cf:preview  # build + run the Worker locally in workerd (reads .dev.vars)
npm run cf:deploy   # build + deploy to Cloudflare
```

## Deploying to Cloudflare

The Worker is named `uzcarwan` (`wrangler.jsonc`). It has not been deployed
yet. Once per account:

```bash
npx wrangler login
npx wrangler secret put DUKONLINE_STOREFRONT_KEY
```

Then run `npm run cf:deploy`. For `cf:preview`, put the same variables in
`.dev.vars` (a copy of `.env.local` works). `next/image` is optimised by
Cloudflare Images through the `IMAGES` binding (free tier: 5,000 unique
transformations a month).

Pushing to GitHub does not deploy anything. If you want every push to `main`
to deploy, connect the repo in Cloudflare → Workers → `uzcarwan` → Settings →
Builds, with build command `npm run cf:build` and deploy command
`npx wrangler deploy`.

## Design: "Karvon"

The look comes from the UZCARWAN logo: a gold camel caravan on a dune, and a
royal-blue house. All surfaces are light. There are no dark bands.

| Role | Token | Value |
| --- | --- | --- |
| Page ground (sand) | `--color-bg` | `#f7f0e1` |
| Cards, header | `--color-surface` | `#ffffff` |
| Footer, sunken areas | `--color-surface-sunken` | `#efe3c4` |
| Text (navy) | `--color-ink` | `#13235e` |
| Actions, headings (royal blue) | `--color-accent` | `#1a3aa6` |
| Bands, rules, badges (caravan gold) | `--color-gold` | `#e0aa1e` |
| Gold-tinted text on light | `--color-gold-ink` | `#6b5a2e` |

- **Gold is never text on a light surface**, because it fails contrast. Text
  on gold is navy (`--color-on-gold`). Gold-coloured labels use
  `--color-gold-ink`.
- **The dune.** `--dune` (in `tokens.css`) draws the logo's two gold waves.
  It runs along the bottom of the hero into the gold "Bo'yoq turlari" band,
  and along the foot of the calculator panel. The footer has a sand-coloured
  version of the same curve.
- **Section headings** (`features/home/SectionHeading.tsx`) are a short gold
  bar with the section number, then the title in blue Montserrat.
- **Selected states** (size chips, colour filters, segmented controls) fill
  with navy ink and use white text.
- **Type.** Montserrat (600–800) for headings, prices, buttons and labels,
  like the logo's tagline. Inter for body text and product names. Both load
  Cyrillic for ERP names. Big headings are sentence case. Only small labels
  and buttons are uppercase.
- **Logo.** `src/assets/brand/uzcarwan-logo.jpg` is the artwork cropped to its
  content (1230 × 590). `components/layout/Logo.tsx` renders it through
  `next/image`. On white it sits as it is. On sand, pass `blend`, which
  multiplies the JPG's white background away. The favicon
  (`src/app/icon.svg`) is a simplified house over a gold dune.
- `src/styles/tokens.css` is the only place colours, type, spacing, radii and
  shadows are defined. Every component styles itself in its own
  `*.module.css`.

## Brand name vs. the ERP

The ERP still names the store **"Surxon Weber"** and the organization
**"1-UZCARWAN"**. The visible brand comes from `BRAND` in
`src/config/store.ts`, not from the API. That covers the page titles, link
previews, header, hero and footer. Rename it there if the brand changes.

ERP banners are not shown on this site. The hero always shows the UZCARWAN
logo. On 2026-12-12 the only ERP banner was the old dark "Surxon Weber
Biznes" artwork, so the banner strip was removed. The API client still reads
banners (`getStore().banners`), so a strip can be added back if the shop
uploads new artwork.

## How paint is sold

- **Type, colour and pack size come from the name.** The ERP sends none of
  them ("WEBER YASHIL 2.7KG", "WEBER VUNUTURINNI 20KG", "WEBER YAHTA LAK 2.3KG"),
  so `src/lib/materials/paint.ts` reads them:
  - The type: an ERP category named like "Emal" / "Lak" / "Emulsiya" wins.
    Otherwise words in the name decide (`lak`, `emal`, `vunuturinni`,
    `akril`, ...), and a colour word alone means an enamel.
  - The colour, from Uzbek, Russian and English words (`yashil`, `siniy`,
    `oq`, ...).
  - The pack, from "2.7KG" ("09KG" is read as 0.9 kg).

  Products whose names differ only in pack size form one line, and every card
  and product page links its other sizes.
- **Catalog filters** are type and colour. ERP categories appear as a filter
  only once the shop creates some.
- **Units and variants** work as the ERP defines them (Dona, Kilogram, a box of
  4 buckets...). Units of one product share its stock. Kilograms can be
  ordered in tenths, counted goods only whole. The rules are in `units.ts` and
  `options.ts`.
- **USD prices** are intentional for some products and are shown in dollars,
  with the ERP's so'm figure beside them on the product page. Totals are summed
  per currency. At checkout the customer picks So'm, Dollar or Dollar + so'm.
  This choice is display only and is not sent with the order. The rate is the
  ERP's (`price / cur_price`).
- **Orders** send each line in its own unit, with `unit_id` only for a non-base
  unit. `/api/orders` re-checks stock first, because the ERP has answered
  over-stock on products without variants with a bare 500. Delivery is never
  priced on the site: the shop agrees it by phone after the order.

### Paint calculator

`/calculator?kind=emulsion|enamel|varnish` works out the kilograms for a room
(walls less doors and windows, ceiling optional) or for a measured area. The
formula is area × coats × consumption per coat, plus 10 %. Consumption
defaults to the type's usual figure (emulsion 0.2, enamel 0.13, varnish
0.1 kg/m², in `PAINT_KINDS`), and the customer can type the one printed on the
tin. Fields are declared as data in `src/lib/materials/calculator.ts`.

`planPaint` then picks, for each line of that type in stock, the cheapest mix
of tins that holds at least that much. Prices are compared in so'm, so
USD-priced buckets compete fairly: 28.4 kg of emulsion is 1 × 20 kg + 3 × 4 kg.
Each line (each enamel colour) gets its own "Savatga" button.

## Shop details

Phone numbers, pickup address, hours and delivery area are not in the API.
They go in `STORE_CONTACT` in `src/config/store.ts`. Empty fields are simply
not shown. The checkout map opens on Termiz (`MAP_CENTER`).

## Layout

```text
src/
├── app/                routes only: layout, pages, loading/error/not-found, api/, icon.svg
├── assets/brand/       the UZCARWAN logo
├── features/           each page's building blocks
│   ├── home/           Hero, KindTiles (gold band), ProductSection, CalculatorBand, HowToOrder, SectionHeading
│   ├── catalog/        FilterPanel, FiltersDrawer, SortSelect, URL params
│   ├── product/        ProductDetail, Gallery, OptionPicker, BuyBox, SpecTable
│   ├── calculator/     CalculatorView, CalcForm, CalcResult
│   ├── cart/           CartView, CartLine
│   ├── checkout/       CheckoutForm, MapPicker, OrderSuccess
│   └── account/        AccountView, LoginForm, CustomerPortal
├── components/
│   ├── layout/         Header, Logo, SearchBox, MobileNav, ShopOverlays, Footer, Breadcrumbs
│   ├── product/        ProductCard, ProductGrid
│   └── ui/             Button, Container, Dialog, Stepper, Segmented, Price, SafeImage, Swatch, ...
├── config/             brand name and shop contact details
├── lib/
│   ├── storefront/     API client, store (the one data seam), catalog logic, types, currency
│   ├── materials/      paint (type, colour, pack, tin plans), calculator, units, buy options, specs
│   ├── cart/           pure reducers (lines.ts), quantities, useCart, CartSync
│   └── customer/       session cookie, useCustomer
└── styles/             tokens.css (design tokens), reset.css
```

## Notes

- The API has no per-product, category or pagination endpoint. The whole
  catalog comes in one response (cached 60 s). Categories, search, filters
  and similar products are derived from it in
  `src/lib/storefront/catalog.ts`. Products without a category are grouped as
  "Boshqa mahsulotlar".
- With an empty catalog the home page still works. It hides the gold
  paint-type band and the hero's dune with it.
- The cart is kept in localStorage and re-checked against the catalog on
  every load (prices, stock caps, removed products).
- Customers sign in with their in-store code (`CUST-XXXXXX`). It is mirrored
  into an httpOnly cookie so the server can fetch their personal prices.
- Copy is Uzbek (Latin) only.
- `tests/fixtures.ts` holds the Weber catalog as the ERP sent it on
  2026-10-21. The unit tests (`npm test`) run on it.
