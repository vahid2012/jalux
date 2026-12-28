import type { APIContext } from "astro";

export const prerender = false;

const EXAM_PATHS: Record<string, string> = {
  "azmoon-kargozar-gomrok": "/azmoon-kargozar-gomrok/",
  "azmoon-zist-12": "/azmoon-zist-12/",
  "azmoon-shimi-12": "/azmoon-shimi-12/"
};

export async function GET({ request, locals, cookies }: APIContext) {
  const env = locals.runtime?.env;
  const url = new URL(request.url);
  const authority = url.searchParams.get("Authority") || "";
  const status = (url.searchParams.get("Status") || "").toUpperCase();

  if (!env?.DB || !env.ZARINPAL_MERCHANT_ID || !authority) {
    return new Response("اطلاعات بازگشت از درگاه معتبر نیست.", { status: 400 });
  }

  const order = await env.DB.prepare(
    "SELECT id, exam_slug, amount_rial, status, access_token, expires_at FROM exam_payments WHERE authority = ? LIMIT 1"
  ).bind(authority).first<{ id: string; exam_slug: string; amount_rial: number; status: string; access_token: string | null; expires_at: string }>();

  if (!order || !(order.exam_slug in EXAM_PATHS)) {
    return new Response("سفارش پرداخت پیدا نشد.", { status: 404 });
  }

  const destination = new URL(EXAM_PATHS[order.exam_slug], url.origin);

  if (status !== "OK") {
    await env.DB.prepare("UPDATE exam_payments SET status = 'failed' WHERE id = ? AND status = 'pending'").bind(order.id).run();
    destination.searchParams.set("payment", "cancelled");
    return Response.redirect(destination, 303);
  }

  if (new Date(order.expires_at).getTime() < Date.now()) {
    destination.searchParams.set("payment", "expired");
    return Response.redirect(destination, 303);
  }

  let accessToken = order.access_token;
  if (order.status !== "paid") {
    const verifyResponse = await fetch("https://api.zarinpal.com/pg/v4/payment/verify.json", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        merchant_id: env.ZARINPAL_MERCHANT_ID,
        amount: order.amount_rial,
        authority
      })
    });
    const verification = await verifyResponse.json() as { data?: { code?: number; ref_id?: number }; errors?: { code?: number; message?: string } };
    if (!verifyResponse.ok || ![100, 101].includes(Number(verification.data?.code))) {
      destination.searchParams.set("payment", "failed");
      return Response.redirect(destination, 303);
    }

    accessToken = crypto.randomUUID() + crypto.randomUUID();
    const paidAt = new Date();
    const accessExpiresAt = new Date(paidAt.getTime() + 2 * 60 * 60 * 1000).toISOString();
    await env.DB.prepare(
      "UPDATE exam_payments SET status = 'paid', access_token = ?, ref_id = ?, paid_at = ?, expires_at = ? WHERE id = ? AND status = 'pending'"
    ).bind(accessToken, String(verification.data?.ref_id ?? ""), paidAt.toISOString(), accessExpiresAt, order.id).run();
    const confirmed = await env.DB.prepare("SELECT access_token FROM exam_payments WHERE id = ? AND status = 'paid' LIMIT 1").bind(order.id).first<{access_token:string}>();
    accessToken = confirmed?.access_token || null;
  }

  if (!accessToken) {
    return new Response("تأیید پرداخت انجام شد اما ایجاد دسترسی با خطا روبه‌رو شد. با پشتیبانی تماس بگیرید.", { status: 500 });
  }

  cookies.set("jalux_exam_access", accessToken, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: EXAM_PATHS[order.exam_slug],
    maxAge: 2 * 60 * 60
  });

  return Response.redirect(destination, 303);
}
