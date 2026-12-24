import type { APIRoute } from "astro";
import { randomId, validSameOrigin, allowRequest } from "../../../lib/security";
const slug=(s:string)=>s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-|-$/g,"").slice(0,65);
export const GET:APIRoute=async({locals})=>{const r=await locals.runtime.env.DB.prepare("SELECT slug,title,company_name,description,country,city,published_at,expires_at FROM ads WHERE approval_status='approved' AND payment_status='approved' AND julianday(expires_at)>julianday('now') ORDER BY published_at DESC LIMIT 100").all();return Response.json(r.results)};
export const POST:APIRoute=async({request,locals})=>{
 const e=locals.runtime.env;
 if(!validSameOrigin(request,e.SITE_URL))return new Response("Forbidden",{status:403});
 const ip=request.headers.get("cf-connecting-ip")||"unknown";
 if(!(await allowRequest(e.DB,"ad-submit",ip,5,15)))return Response.json({error:"درخواست‌های زیادی ارسال شده است؛ بعداً دوباره تلاش کنید."},{status:429});
 const d=await request.json().catch(()=>null) as any;
 const categoryId=String(d?.category_id||"").trim();
 const category=categoryId?await e.DB.prepare("SELECT id FROM categories WHERE id=? AND is_active=1").bind(categoryId).first():null;
 const title=String(d?.title||"").trim(),company=String(d?.company_name||"").trim(),desc=String(d?.description||"").trim(),country=String(d?.country||"").trim(),city=String(d?.city||"").trim(),phone=String(d?.contact_phone||"").trim(),wa=String(d?.whatsapp||"").trim(),contactName=String(d?.contact_name||"").trim(),contactEmail=String(d?.contact_email||"").trim();
 if((categoryId&&!category)||title.length<5||title.length>120||company.length<2||company.length>160||desc.length<30||desc.length>5000||!country||country.length>80||!phone||phone.length>30||wa.length>30||contactName.length<2||contactName.length>120||contactEmail.length>160|| (contactEmail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)))return Response.json({error:"فیلدها را با اطلاعات معتبر تکمیل کنید."},{status:400});
 const id=randomId(),trackingCode="JX-"+randomId().replace(/[^a-z0-9]/gi,"").slice(0,10).toUpperCase(),s=slug(title)+"-"+id.slice(0,8);
 await e.DB.prepare("INSERT INTO ads(id,owner_user_id,slug,title,company_name,description,category_id,country,city,contact_phone,whatsapp,contact_name,contact_email,tracking_code) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(id,"guest-submissions",s,title,company,desc,category?categoryId:null,country,city,phone,wa,contactName,contactEmail,trackingCode).run();
 return Response.json({ok:true,id,tracking_code:trackingCode,slug:s,price_toman:6000000,duration_days:365,payment:{card_holder:e.PAYMENT_CARD_HOLDER||"",card_number:e.PAYMENT_CARD_NUMBER||"",iban:e.PAYMENT_IBAN||""},status:"pending_payment"},{status:201});
};
