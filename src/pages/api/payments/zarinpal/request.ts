export const prerender = false;

// درگاه زرین‌پال موقتاً غیرفعال است؛ هیچ درخواست پرداخت جدیدی پذیرفته نمی‌شود.
export async function POST() {
  return Response.json(
    { error: "درگاه پرداخت جالوکس موقتاً غیرفعال است. شرکت در آزمون‌ها در حال حاضر رایگان است." },
    { status: 503 }
  );
}
