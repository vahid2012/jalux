import type { APIRoute } from "astro";
export const GET: APIRoute = async ({ locals }) => {
 const base = locals.runtime.env.SITE_URL || "https://jalux.ir";
 const staticPaths = ["/","/trade/","/web-design/","/about-us/","/contact-us/","/submit-ad/","/faq/","/advertising-prices/","/web-design/pricing/","/trade/categories/","/blog/","/blog/export-readiness/","/blog/find-reliable-supplier/","/blog/export-company-website/"];
 const [categories,ads] = await Promise.all([
  locals.runtime.env.DB.prepare("SELECT slug FROM categories WHERE is_active=1 ORDER BY sort_order,name").all<{slug:string}>(),
  locals.runtime.env.DB.prepare("SELECT slug,updated_at FROM ads WHERE approval_status='approved' AND payment_status='approved' AND julianday(expires_at)>julianday('now') ORDER BY published_at DESC LIMIT 5000").all<{slug:string;updated_at:string}>()
 ]);
 const now = new Date().toISOString();
 const urls = [...staticPaths.map(path=>({loc:base+path,lastmod:now})),...categories.results.map(c=>({loc:base+"/trade/category/"+encodeURIComponent(c.slug)+"/",lastmod:now})),...ads.results.map(a=>({loc:base+"/trade/ad/"+encodeURIComponent(a.slug)+"/",lastmod:new Date(a.updated_at+"Z").toISOString()}))];
 const xml = '<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>"<url><loc>"+u.loc.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")+"</loc><lastmod>"+u.lastmod+"</lastmod></url>").join("")+"</urlset>";
 return new Response(xml,{headers:{"content-type":"application/xml; charset=utf-8","cache-control":"public, max-age=300"}});
};