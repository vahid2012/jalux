import type { APIRoute } from "astro";
export const GET: APIRoute = () => {
 const urls = ["/", "/azmoon-kargozar-gomrok/", "/azmoon-zist-12/", "/azmoon-shimi-12/"];
 const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(path => `<url><loc>https://jalux.ir${path}</loc></url>`).join("")}</urlset>`;
 return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
};
