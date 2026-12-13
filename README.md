# UZCARWAN 2

Online store for **UZCARWAN 2** (*Trade · Partnership · Prosperity*), a full
hardware and building-materials shop: nails and screws, paint, hand tools,
electrical goods, plumbing and garden, drywall, dry mixes and more, some 1,590
products. The shop is a tenant of the dukonline.uz ERP: products, prices,
stock and customer accounts come from the dukonline Storefront API. The only
thing the site writes back is an order.

Built with Next.js 16 (App Router), React 19 and CSS Modules. It deploys as a
Cloudflare Worker through OpenNext.

The repository was called `uzcarwan-1` until 2026-12-13. Old GitHub links
redirect here. It began as a copy of the Surxon Weber paint store
(`qurilish_mollari`), which is a separate project: changes to one do not reach
the other.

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

The Worker is named `uzcarwan` (`wrangler.jsonc`) and is live at
https://uzcarwan.dukonline.workers.dev. Once per account:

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
- **The dune.** `--dune` (in `tokens.css`) draws the logo's two gold waves. It
  runs along the bottom of the hero into the gold band of departments. The
  footer has a sand-coloured version of the same curve.
- **Rows, not photo cards.** The shop has photos for only a handful of
  products, so nothing depends on them. Goods are listed as rows with their
  sizes as buttons, and each department has its own icon
  (`components/ui/DepartmentIcon.tsx`). A product page shows a photo only when
  there is one.
- **Drawn sizes.** Nails hang from a gold rail at their true relative length
  (`NailRail.tsx`), and cable cross-sections are drawn to scale with each
  other (`SizeShowcase.tsx`).
- **Selected states** fill with blue and use white text.
- **Type.** Montserrat (600–800) for headings, prices, buttons and labels,
  like the logo's tagline. Inter for body text and product names. Both load
  Cyrillic for ERP names. Headings and buttons are sentence case.
- **Logo.** `src/assets/brand/uzcarwan-logo.jpg` is the artwork cropped to its
  content (1230 × 590). `components/layout/Logo.tsx` renders it through
  `next/image`. On white it sits as it is. On sand, pass `blend`, which
  multiplies the JPG's white background away. The favicon
  (`src/app/icon.svg`) is a simplified house over a gold dune.
- **Desktop and phone.** From 860 px the search field is in the header. Below
  that, the home page has its own field, other pages open a full search
  screen, and the twelve departments scroll sideways in two rows.
- `src/styles/tokens.css` is the only place colours, type, spacing, radii and
  shadows are defined. Every component styles itself in its own
  `*.module.css`.

## Brand name vs. the ERP

The visible brand comes from `BRAND` in `src/config/store.ts`, not from the
API. That covers the page titles, link previews, header, hero and footer.
Rename it there if the brand changes. ERP banners are not shown.

## How the catalog is organised

The ERP gives every product the category "Weber" and no type, brand, colour
or size. All of that is read from the product's name.

- **Spelling.** Names are in Cyrillic Uzbek and Russian, and customers type in
  Latin. `fold()` (`src/lib/text.ts`) writes both the same way, so "samorez"
  finds "саморез" and "2x2.5" finds "2х2,5". Every rule below works on folded
  text.
- **Departments.** `src/lib/materials/departments.ts` lists the twelve
  departments, the type tabs in each, and the name rules that place a
  product. The first rule that matches wins. If the shop creates an ERP
  category with the same name as a department ("Elektr va yoritish"), that
  category wins over the name. A product in the wrong department is fixed
  there, or by giving it that category in the ERP.
- **Families.** The ERP lists every size as its own product.
  `families.ts` groups products whose names differ only in size or colour into
  one row: 1,588 products become about 870 rows. Box weights and the shop's
  codes in brackets do not count as sizes. Each size keeps its own price,
  stock and product page.
- **Search** (`src/lib/storefront/search.ts`) matches every word of the query
  against the name, article number, department, type and colour, with a table
  of Uzbek and Russian synonyms. When nothing matches it suggests close
  spellings. The browser loads the product list from `/api/catalog` only when
  somebody uses the search field.
- **Home page picks** (`showcase.ts`): the nails, the Uzkabel sizes, the Weber
  shades and the three renovation lists are looked up in the live feed by
  name. A block disappears by itself when the shop no longer has enough of it.

Catalog addresses: `/catalog?d=mix&t=samorez&b=Мехмаш&q=...&stock=1&sort=price-asc&n=48`
(department, type, brands, search, in stock only, order, rows shown).

## How goods are sold

- **Units** work as the ERP defines them. Kilograms, metres and litres can be
  ordered in tenths, pieces only whole. Units of one product share its stock.
  The rules are in `units.ts` and `options.ts`.
- **Stock.** A product the ERP reports as out of stock shows "Hozir omborda
  yo‘q" and cannot be added to the cart.
- **Prices** are in so'm everywhere, also for products the ERP prices in
  dollars (it sends both figures). At checkout the customer picks So'm, Dollar
  or Dollar + so'm. This choice is display only and is not sent with the
  order. The rate is the ERP's (`price / cur_price`).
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
of tins that holds at least that much. Each line (each enamel colour) gets its
own "Savatga" button. Paint type, colour and pack size are read from the name
in `src/lib/materials/paint.ts`.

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
│   ├── home/           Hero, HeroSearch, Departments, SizeShowcase, Shelf, HowToOrder, Section
│   ├── catalog/        DepartmentNav, FilterBar, SortSelect, URL params
│   ├── product/        ProductDetail, Gallery, OptionPicker, BuyBox, SpecTable
│   ├── calculator/     CalculatorView, CalcForm, CalcResult
│   ├── cart/           CartView, CartLine
│   ├── checkout/       CheckoutForm, MapPicker, OrderSuccess
│   └── account/        AccountView, LoginForm, CustomerPortal
├── components/
│   ├── layout/         Header, Logo, SearchBox, ShopOverlays (menu, cart, search), Footer, Breadcrumbs
│   ├── product/        FamilyRow (sizes + buy), ProductRows (plain lines), NailRail, BuyControls
│   └── ui/             Button, Container, DepartmentIcon, Dialog, Stepper, Segmented, Price, ...
├── config/             brand name and shop contact details
├── lib/
│   ├── text.ts         fold(): one spelling for Latin and Cyrillic
│   ├── storefront/     API client, store (the one data seam), catalog logic, search, types, currency
│   ├── materials/      departments, families, rows, showcase, paint, calculator, units, options, specs
│   ├── cart/           pure reducers (lines.ts), quantities, useCart, CartSync
│   └── customer/       session cookie, useCustomer
└── styles/             tokens.css (design tokens), reset.css
```

## Notes

- The API has no per-product, category or pagination endpoint. The whole
  catalog comes in one response (cached 60 s), and every list is derived from
  it in `src/lib/storefront/catalog.ts`.
- The cart is kept in localStorage and re-checked against the catalog (prices,
  stock caps, removed products).
- Customers sign in with their in-store code (`CUST-XXXXXX`). It is mirrored
  into an httpOnly cookie so the server can fetch their personal prices.
- Copy is Uzbek (Latin) only. Product names stay as the ERP has them.
- `tests/fixtures.ts` holds real names from the live feed. When a product lands
  in the wrong department or row, add its name there and a check in
  `tests/hardware.test.ts` before changing a rule.
