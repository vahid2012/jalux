export const prerender = false;

const EXAMS = new Set(["azmoon-kargozar-gomrok", "azmoon-zist-12", "azmoon-shimi-12"]);
const AMOUNT_TOMAN = 50000;
const AMOUNT_RIAL = AMOUNT_TOMAN * 10;

function normalizeDigits(value: string) {
  return value.replace(/[۰-۹]/g, digit => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));
}

export async function POST({ request, locals }: { request: Request; locals: App.Locals }) {
  try {
    const env = locals.runtime?.env;
    if (!env?.DB || !env.ZARINPAL_MERCHANT_ID) {
      return Response.json({ error: "درگاه پرداخت هنوز در تنظیمات سایت فعال نشده است." }, { status: 503 });
    }

    const body = await request.json() as { exam?: string; fullName?: string; phone?: string; age?: string | number };
    const exam = String(body.exam || "");
    const fullName = String(body.fullName || "").trim().replace(/\s+/g, " ");
    const phone = normalizeDigits(String(body.phone || "")).replace(/[\s()-]/g, "");
    const age = Number(normalizeDigits(String(body.age || "")));

    if (!EXAMS.has(exam)) return Response.json({ error: "آزمون انتخاب‌شده معتبر نیست." }, { status: 400 });
    if (fullName.length < 3 || fullName.length > 100) return Response.json({ error: "نام و نام خانوادگی را درست وارد کنید." }, { status: 400 });
    if (!/^09\d{9}$/.test(phone)) return Response.json({ error: "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد." }, { status: 400 });
    if (!Number.isInteger(age) || age < 10 || age > 100) return Response.json({ error: "سن باید بین ۱۰ تا ۱۰۰ سال باشد." }, { status: 400 });

    const id = crypto.randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    await env.DB.prepare(
      "INSERT INTO exam_payments (id, exam_slug, amount_toman, amount_rial, candidate_name, candidate_phone, candidate_age, status, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)"
    ).bind(id, exam, AMOUNT_TOMAN, AMOUNT_RIAL, fullName, phone, age, now.toISOString(), expiresAt).run();

    const callbackUrl = new URL("/api/payments/zarinpal/verify", request.url).toString();
    const gatewayResponse = await fetch("https://api.zarinpal.com/pg/v4/payment/request.json", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        merchant_id: env.ZARINPAL_MERCHANT_ID,
        amount: AMOUNT_RIAL,
        callback_url: callbackUrl,
        description: `هزینه شرکت در آزمون جالوکس - ${exam}`,
        metadata: { mobile: phone }
      })
    });

    const result = await gatewayResponse.json() as { data?: { code?: number; authority?: string }; errors?: { message?: string; code?: number } };
    const authority = result.data?.authority;
    if (!gatewayResponse.ok || result.data?.code !== 100 || !authority) {
      await env.DB.prepare("UPDATE exam_payments SET status = 'failed' WHERE id = ?").bind(id).run();
      return Response.json({ error: result.errors?.message || "ایجاد درخواست پرداخت در زرین‌پال ناموفق بود." }, { status: 502 });
    }

    await env.DB.prepare("UPDATE exam_payments SET authority = ? WHERE id = ?").bind(authority, id).run();
    return Response.json({
      paymentUrl: `https://www.zarinpal.com/pg/StartPay/${encodeURIComponent(authority)}`,
      amountToman: AMOUNT_TOMAN
    });
  } catch (error) {
    return Response.json({ error: "خطا در ایجاد پرداخت. لطفاً دوباره تلاش کنید." }, { status: 500 });
  }
}
