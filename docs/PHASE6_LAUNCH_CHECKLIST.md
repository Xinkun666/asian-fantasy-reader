# Phase 6 On-Site Launch Checklist

- Confirm `NEXT_PUBLIC_SITE_URL` is set to the public origin.
- Apply all migrations through Phase 7.
- Verify `/sitemap.xml` includes public pages and book detail URLs.
- Verify `/robots.txt` blocks private routes and points to sitemap.
- Verify legal pages: terms, privacy, copyright, cookies.
- Verify Cookie consent appears once and persists after acceptance.
- Verify book detail pages include JSON-LD in page source.
- Verify mobile layouts for home, books, pricing, Reader, legal, and creations.
- Verify unauthenticated users cannot write Reader, credits, or community data.
- Replace mock checkout with real Stripe before real paid launch.
