import {defineMiddleware} from "astro:middleware";
import {getSessionUser} from "./lib/auth";
export const onRequest=defineMiddleware(async(ctx,next)=>{ctx.locals.user=null;try{const env=ctx.locals.runtime?.env;if(env?.DB)ctx.locals.user=await getSessionUser(env.DB,ctx.request.headers.get("cookie"),env.ADMIN_EMAIL)}catch{ctx.locals.user=null}return next()});
