import type { APIRoute } from "astro";

type AIEnv = { AI?: Ai };

const subjects: Record<string, string> = {
  customs: "آزمون کارگزار گمرکی",
  biology: "زیست‌شناسی پایه دوازدهم",
  chemistry: "شیمی پایه دوازدهم",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.user || locals.user.role !== "admin") {
    return json({ error: "برای استفاده از ابزار تولید سؤال باید مدیر وارد شده باشد." }, 403);
  }

  const env = locals.runtime.env as typeof locals.runtime.env & AIEnv;
  if (!env.AI) {
    return json({ error: "اتصال Workers AI هنوز فعال نشده است. در Cloudflare برای محیط Production و Preview یک Binding با نام AI اضافه و سایت را دوباره Deploy کنید." }, 503);
  }

  let body: { subject?: string; topic?: string; count?: number };
  try {
    body = await request.json();
  } catch {
    return json({ error: "درخواست نامعتبر است." }, 400);
  }

  const subject = body.subject || "";
  const topic = String(body.topic || "").trim();
  const count = Math.min(5, Math.max(1, Number(body.count) || 5));
  if (!subjects[subject]) return json({ error: "موضوع آزمون معتبر نیست." }, 400);
  if (topic.length < 3 || topic.length > 180) return json({ error: "عنوان مبحث باید بین ۳ تا ۱۸۰ نویسه باشد." }, 400);

  try {
    const result = await env.AI.run("@cf/meta/llama-3.2-3b-instruct", {
      messages: [
        {
          role: "system",
          content: "تو طراح سؤال آزمون آموزشی فارسی هستی. فقط JSON معتبر برگردان؛ بدون Markdown و متن اضافه. سؤال‌ها باید دقیق، مستقل، دارای چهار گزینه غیرتکراری و فقط یک پاسخ درست باشند. پاسخ و توضیح باید علمی و قابل بررسی باشند. اگر درباره جزئیات منبع مطمئن نیستی، ادعای ساختگی نکن.",
        },
        {
          role: "user",
          content: `برای «${subjects[subject]}» از مبحث «${topic}» دقیقاً ${count} سؤال چهارگزینه‌ای فارسی در سطح آزمون استاندارد طراحی کن. قالب خروجی دقیقاً این باشد: {"questions":[{"question":"متن سؤال","options":["گزینه ۱","گزینه ۲","گزینه ۳","گزینه ۴"],"answer":0,"explanation":"توضیح کوتاه پاسخ درست"}]}. مقدار answer فقط شماره گزینه درست از صفر تا سه باشد.`,
        },
      ],
      max_tokens: 1800,
      temperature: 0.35,
    }) as { response?: string };

    const raw = String(result?.response || "").trim();
    const clean = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    const parsed = JSON.parse(clean) as { questions?: unknown[] };
    if (!Array.isArray(parsed.questions) || parsed.questions.length !== count) {
      return json({ error: "مدل خروجی کامل و قابل‌استفاده تولید نکرد. لطفاً دوباره تلاش کنید." }, 502);
    }

    const questions = parsed.questions.map((item: any) => ({
      question: String(item?.question || "").trim(),
      options: Array.isArray(item?.options) ? item.options.slice(0, 4).map((v: unknown) => String(v).trim()) : [],
      answer: Number(item?.answer),
      explanation: String(item?.explanation || "").trim(),
    }));

    const valid = questions.every(q =>
      q.question.length > 8 &&
      q.options.length === 4 &&
      q.options.every((v: string) => v.length > 0) &&
      new Set(q.options).size === 4 &&
      Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3 &&
      q.explanation.length > 3
    );
    if (!valid) return json({ error: "ساختار سؤال‌های تولیدشده معتبر نبود. دوباره تلاش کنید." }, 502);

    return json({ questions, notice: "این سؤال‌ها پیش‌نویس هوش مصنوعی هستند؛ پیش از انتشار، پاسخ و منبع علمی آن‌ها را بررسی کنید." });
  } catch (error) {
    return json({ error: "تولید سؤال انجام نشد. ممکن است سهمیه رایگان روزانه تمام شده باشد.", detail: error instanceof Error ? error.message : "AI error" }, 503);
  }
};
