import type { APIRoute } from "astro";
import { validSameOrigin, randomId } from "../../../../../lib/security";
export const PUT:APIRoute=async({params,request,locals})=>{
 const e=locals.runtime.env,u=locals.user;
 if(!u||u.role!=="admin")return new Response("Forbidden",{status:403});
 if(!validSameOrigin(request,e.SITE_URL))return new Response("Forbidden",{status:403});
 const d=await request.json().catch(()=>null) as any;
 const id=params.id!;
 const ad=await e.DB.prepare("SELECT id FROM ads WHERE id=?").bind(id).first();
 if(!ad)return new Response("Not found",{status:404});
 const title=String(d?.title||"").trim(),company=String(d?.company_name||"").trim(),description=String(d?.description||"").trim(),country=String(d?.country||"").trim(),city=String(d?.city||"").trim(),phone=String(d?.contact_phone||"").trim(),whatsapp=String(d?.whatsapp||"").trim(),contactName=String(d?.contact_name||"").trim(),contactEmail=String(d?.contact_email||"").trim();
 if(title.length<5||title.length>120||company.length<2||company.length>160||description.length<30||description.length>5000||!country||country.length>80||!phone||phone.length>30||whatsapp.length>30||contactName.length<2||contactName.length>120||contactEmail.length>160)return Response.json({error:"اطلاعات واردشده معتبر نیست."},{status:400});
 await e.DB.batch([
  e.DB.prepare("UPDATE ads SET title=?,company_name=?,description=?,country=?,city=?,contact_phone=?,whatsapp=?,contact_name=?,contact_email=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(title,company,description,country,city,phone,whatsapp,contactName,contactEmail||null,id),
  e.DB.prepare("INSERT INTO admin_logs(id,admin_user_id,action,entity_type,entity_id,details) VALUES(?,?,?,?,?,?)").bind(randomId(),u.id,"ad_edited","ad",id,"ویرایش اطلاعات آگهی توسط مدیر")
 ]);
 return Response.json({ok:true});
};
