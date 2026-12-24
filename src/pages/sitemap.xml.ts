import type {APIRoute} from "astro";
export const GET:APIRoute=async({locals})=>{
  const base=locals.runtime.env.SITE_URL||"https://jalux.ir";
  const staticPaths=["/","/trade/","/web-design/","/about-us/","/contact-us/","/submit-ad/","/faq/","/advertising-prices/","/web-design/pricing/","/trade/categories/","/blog/","/blog/export-readiness/","/blog/find-reliable-supplier/","/blog/export-company-website/"];
  const ads=await locals.runtime.env.DB.prepare("SELECT slug,updated_at FROM ads WHERE approval_status='approved' AND payment_status='approved' AND julianday(expires_at)>julianday('now') ORDER BY published_at DESC LIMIT 5000").all<{slug:string;updated_at:string}>();
  const urls=[...staticPaths.map(p=>({loc:base+p,lastmod:new Date().toISOString()})),...ads.results.map(a=>({loc:base+"/trade/ad/"+encodeURIComponent(a.slug)+"/",lastmod:new Date(a.updated_at+"Z").toISOString()}))];
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u.loc.replace(/&/g,"&amp;")+'</loc><lastmod>'+u.lastmod+'</lastmod></url>').join("")+'</urlset>';
  return new Response(xml,{headers:{"content-type":"application/xml; charset=utf-8","cache-control":"public, max-age=300"}});
};
