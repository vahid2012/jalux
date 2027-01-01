import type { APIRoute } from "astro";

const paths = [
  "/",
  "/azmoon-kargozar-gomrok/",
  "/azmoon-zist-12/",
  "/azmoon-shimi-12/",
  "/azmoon-rahnamayan-gardeshgari/",
  "/azmoon-modir-fanni-band-b/",
  ...Array.from({ length: 8 }, (_, i) => `/azmoon-zist-12/fasl-${i + 1}/`),
  ...Array.from({ length: 4 }, (_, i) => `/azmoon-shimi-12/fasl-${i + 1}/`),
  "/about-us/",
  "/contact-us/",
  "/faq/",
  "/advertising-prices/",
  "/trade/",
  "/trade/categories/",
  "/web-design/",
  "/web-design/pricing/",
  "/blog/",
  "/blog/export-readiness/",
  "/blog/find-reliable-supplier/",
  "/blog/export-company-website/",
];

export const GET: APIRoute = () => {
  const urls = paths.map((path) => {
    const loc = `https://jalux.ir${path}`;
    return `  <url><loc>${loc}</loc></url>`;
  });
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
  ].join("\n");

  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
};
