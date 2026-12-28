import { defineMiddleware } from "astro:middleware";
const allowed = new Set(["/", "/azmoon-kargozar-gomrok/", "/sitemap.xml", "/robots.txt", "/favicon.svg"]);
export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const raw = url.pathname;
  const normalized = raw.endsWith("/") ? raw : raw + "/";
  if (allowed.has(raw) || allowed.has(normalized) || raw.startsWith("/_astro/")) return next();
  return Response.redirect(new URL("/", request.url), 301);
});
