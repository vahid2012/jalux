import { defineMiddleware } from "astro:middleware";
const allowed = new Set(["/", "/azmoon-kargozar-gomrok/", "/sitemap.xml", "/robots.txt", "/favicon.svg"]);
export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const path = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
  if (allowed.has(path) || url.pathname.startsWith("/_astro/")) return next();
  return Response.redirect(new URL("/", request.url), 301);
});
