import {defineMiddleware} from "astro:middleware";import {getSessionUser} from "./lib/auth";
export const onRequest=defineMiddleware(async(ctx,next)=>{ctx.locals.user=null;try{const db=ctx.locals.runtime?.env?.DB;if(db)ctx.locals.user=await getSessionUser(db,ctx.request.headers.get("cookie"))}catch{ctx.locals.user=null}return next()});
