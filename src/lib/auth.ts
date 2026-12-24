import {randomId,randomToken,sha256} from "./security";
const C="jalux_session",D=7;
export async function createSession(db:D1Database,userId:string){const token=randomToken();await db.prepare("INSERT INTO sessions(id,user_id,token_hash,expires_at) VALUES(?,?,?,?)").bind(randomId(),userId,await sha256(token),new Date(Date.now()+D*86400000).toISOString()).run();return token}
export const setSessionCookie=(t:string)=>C+"="+t+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age="+D*86400;
export const clearSessionCookie=()=>C+"=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";
function tokenFrom(h:string|null){return h?.split(";").map(x=>x.trim()).find(x=>x.startsWith(C+"="))?.slice(C.length+1)||null}
export async function getSessionUser(db:D1Database,cookie:string|null,adminEmail?:string){const t=tokenFrom(cookie);if(!t)return null;return await db.prepare(`SELECT u.id,u.email,u.full_name,CASE WHEN lower(u.email)=lower(?) THEN 'admin' ELSE 'user' END role FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now') AND u.status='active'`).bind(adminEmail||"__no_admin__",await sha256(t)).first() as AppUser|null}
export async function revokeSession(db:D1Database,cookie:string|null){const t=tokenFrom(cookie);if(t)await db.prepare("DELETE FROM sessions WHERE token_hash=?").bind(await sha256(t)).run()}
