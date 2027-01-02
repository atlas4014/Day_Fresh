# Day Fresh

Day Fresh is a static storefront for solid perfume and attar, with Sanity as its product CMS and Netlify for hosting and the distributor sales function.

Live site: <https://dayfreshattar.netlify.app>

## Features

- Loads product and combo listings from Sanity. The storefront also defines 11 local fallback products.
- Builds category and product-type filters from the loaded products.
- Shows out-of-stock products with a disabled purchase button.
- Toggles the interface and product names between English and Arabic. Arabic product descriptions are used when available.
- Keeps the cart in browser local storage and opens a prefilled WhatsApp order at checkout.
- Supports distributor links. The storefront reads the distributor code from the URL, looks up active distributor details in Sanity, and uses the returned stock and WhatsApp details.
- Provides a distributor sales page that authenticates through a Netlify Function and records sales as Sanity movements. First-time password setup requires the server-side setup code.

## Technology and files

- `index.html` — storefront structure and embedded logo and hero images.
- `Day Fresh – Solid Perfume & Attar.css` — storefront styles.
- `Day Fresh – Solid Perfume & Attar.js` — Sanity queries, filters, rendering, cart, language toggle, distributor lookup, and checkout.
- `Showcasing attar/` — four tracked images used by the showcase carousel.
- `Attar images/` — referenced by the local product image fallback paths, but the folder is empty and has no tracked images. Those fallback image requests can therefore fail; the storefront's illustration is used only when a product has no image path.
- `stock-management.html` — distributor sales interface.
- `netlify/functions/sales.mjs` — login and sales API at `/api/sales`.
- `_redirects` — maps short distributor links to the storefront with a distributor query parameter.
- `.env.example` — names of the local server-side environment variables.

The storefront uses plain HTML, CSS, and JavaScript. It queries Sanity directly from the browser; the sales API is a Node.js Netlify Function. There is no frontend build step or framework.

Distributor codes are read from the URL and kept in memory for the current page. The storefront removes the legacy `dfdistributor` local-storage entry and does not persist distributor codes. The cart is stored separately in local storage.

## Local setup

1. Install Node.js and the Netlify CLI.
2. Copy `.env.example` to `.env` (in PowerShell, run `Copy-Item .env.example .env`) and set the required values locally. Do not commit `.env`.
3. Run `netlify dev` from the repository root to serve the site and its function.
4. In Sanity's CORS Origins settings, allow the exact origins used to open the storefront, including `https://dayfreshattar.netlify.app` and your local origin. Netlify Dev normally uses `http://localhost:8888`; allow the actual protocol, hostname, and port you use.

Live Server can serve the static storefront, but it does not run the Netlify Function. Use `netlify dev` to use the distributor sales page and `/api/sales` locally. Browser requests to Sanity also require the page's origin to be allowed in Sanity CORS settings.

## Environment variables

- `SANITY_TOKEN` — used by the Netlify Function to access Sanity.
- `SETUP_CODE` — required to create a distributor's first sales login; existing logins do not require it.
