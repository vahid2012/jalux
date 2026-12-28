/// <reference types="astro/client" />
type AppUser={id:string;email:string;full_name:string;role:"user"|"admin"};
declare namespace App { interface Locals { user:AppUser|null; runtime:{env:{DB:D1Database;ZARINPAL_MERCHANT_ID?:string;SITE_URL?:string;WHATSAPP_NUMBER?:string;PAYMENT_CARD_HOLDER?:string;PAYMENT_CARD_NUMBER?:string;PAYMENT_IBAN?:string;SESSION_SECRET?:string;TURNSTILE_SECRET_KEY?:string;AI?:Ai}} } }
