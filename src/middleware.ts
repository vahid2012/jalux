import { defineMiddleware } from "astro:middleware";

const allowed = new Set([
  "/",
  "/azmoon-kargozar-gomrok/",
  "/azmoon-zist-12/",
  "/azmoon-shimi-12/",
  "/azmoon-rahnamayan-gardeshgari/",
  "/azmoon-modir-fanni-band-b/",
  "/sitemap.xml",
  "/robots.txt",
  "/favicon.svg",
]);

const allowedPrefixes = [
  "/_astro/",
  "/api/",
  "/azmoon-zist-12/",
  "/azmoon-shimi-12/",
];

export const onRequest = defineMiddleware(async ({ request, url }, next) => {
  const raw = url.pathname;
  const normalized = raw.endsWith("/") ? raw : raw + "/";

  if (
    allowed.has(raw) ||
    allowed.has(normalized) ||
    allowedPrefixes.some((prefix) => raw.startsWith(prefix))
  ) {
    return next();
  }

  return Response.redirect(new URL("/", request.url), 301);
});
