# Day Fresh

Day Fresh is a small storefront for alcohol-free solid perfume and attar fragrances. Product cards show the fragrance image when available, with a styled illustration fallback for products without an image.

## Local fallback catalogue

The storefront starts with **11 local fallback products**:

| Product code | Product name |
|------------------------------|
| DF-AMB-101 | Amber Fragrance |
| DF-OWR-102 | Oud Wood & Rose |
| DF-SND-103 | Sandalwood Fragrance |
| DF-OUD-104 | Oud Fragrance |
| DF-PAT-105 | Luxury Patchouli |
| DF-ROS-106 | Luxury Rose |
| DF-LAV-107 | Luxury Lavender |
| DF-JAS-108 | Luxury Jasmine |
| DF-SAF-109 | Luxury Saffron |
| DF-VAN-110 | Luxury Vanilla |
| DF-BER-111 | Luxury Bergamot |

The website is a static HTML, CSS and JavaScript storefront. Product images are stored in [`Attar images`](./Attar%20images), and additional product showcase images are stored in [`Showcasing attar`](./Showcasing%20attar) using the matching product ID with a `-showcase` suffix.

## Sanity catalogue and categories

The storefront loads its live product catalogue from Sanity at runtime. If the query fails or returns no products, the local fallback catalogue remains available. To manage live products, edit the Sanity product documents.

Categories are loaded from each product's optional category reference; the category filter bar is generated from categories assigned to at least one product. Create and order categories in Sanity, then assign them to products. The category name is shown in English, with its Arabic name used when the storefront is in Arabic and that translation is available.

Sanity project ID: `39d483xv` (dataset: `production`).

## Storefront behavior

The storefront supports English and Arabic, including right-to-left layout for Arabic. The cart is stored in the browser's local storage, and checkout opens a prefilled WhatsApp order.

Distributor links use `/d/<code>` and redirect to `/?d=<code>`. The storefront saves the lowercase code in local storage and routes orders to the matching active Sanity distributor (`_type: "distributor"`, plain-string `code`, `active`, and `whatsapp`). Active distributors can order only products and combos listed in `available`; those items are greyed out and excluded from the cart if unavailable. Unknown or inactive codes use the owner's WhatsApp number and the normal `inStock` status. If the distributor lookup fails, the storefront keeps its current catalog fallback.
