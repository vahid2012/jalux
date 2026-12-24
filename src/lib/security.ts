const enc=new TextEncoder();
export const randomId=()=>crypto.randomUUID();
export const randomToken=(n=32)=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,"0")).join("");
export async function sha256(v:string){const b=await crypto.subtle.digest("SHA-256",enc.encode(v));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
export async function hashPassword(password:string,salt=randomToken(16)){const key=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveBits"]);const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:Uint8Array.from(salt.match(/.{2}/g)!.map(x=>parseInt(x,16))),iterations:310000,hash:"SHA-256"},key,256);return{salt,hash:[...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,"0")).join("")}}
export async function verifyPassword(p:string,s:string,h:string){return(await hashPassword(p,s)).hash===h}
export function validSameOrigin(req:Request,site?:string){const o=req.headers.get("origin");if(!o)return false;try{return new URL(o).origin===new URL(site||req.url).origin}catch{return false}}
