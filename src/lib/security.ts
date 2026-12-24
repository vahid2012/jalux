const enc=new TextEncoder();
export const randomId=()=>crypto.randomUUID();
export const randomToken=(n=32)=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,"0")).join("");
export async function sha256(v:string){const b=await crypto.subtle.digest("SHA-256",enc.encode(v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
export async function hashPassword(password:string,salt=randomToken(16)){const key=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:Uint8Array.from(salt.match(/.{2}/g)!.map(x=>parseInt(x,16))),iterations:310000,hash:"SHA-256"},key,256);return{salt,hash:[...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,"0")).join("")}}
export async function verifyPassword(p:string,s:string,h:string){return(await hashPassword(p,s)).hash===h}
export function validSameOrigin(req:Request,site?:string){const o=req.headers.get("origin");if(!o)return false;try{return new URL(o).origin===new URL(site||req.url).origin}catch{return false}}

export async function allowRequest(db:D1Database,scope:string,ip:string,limit=8,windowMinutes=15){
 const ipHash=await sha256(ip||"unknown");
 await db.prepare("DELETE FROM request_limits WHERE created_at < datetime('now', '-1 day')").run();
 const row=await db.prepare("SELECT COUNT(*) AS total FROM request_limits WHERE scope=? AND ip_hash=? AND created_at > datetime('now', ?)").bind(scope,ipHash,"-"+windowMinutes+" minutes").first<{total:number}>();
 if((row?.total||0)>=limit)return false;
 await db.prepare("INSERT INTO request_limits(id,scope,ip_hash) VALUES(?,?,?)").bind(randomId(),scope,ipHash).run();
 return true;
}
