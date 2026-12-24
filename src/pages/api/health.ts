import type {APIRoute} from "astro";
export const GET:APIRoute=async({locals})=>{try{await locals.runtime.env.DB.prepare("SELECT 1").first();return Response.json({status:"ok",database:"connected"})}catch{return Response.json({status:"degraded",database:"unavailable"},{status:503})}};
