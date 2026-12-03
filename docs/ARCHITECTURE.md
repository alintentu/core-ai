# Arhitectură inițială

Data verificării surselor: 2026-12-03. Stack-ul este o propunere; cerințele de acces și buget sunt confirmate.

## Decizie propusă

Dashboard React + TypeScript + Vite, responsive, cu PWA. Supabase pentru PostgreSQL, autentificare, fișiere private și funcții server-side. Cloudflare Workers Static Assets pentru frontend. Pentru maximum aproximativ 30 de utilizatori, izolarea datelor și simplitatea operării sunt prioritare față de scalarea distribuită.

Nu avem o nevoie demonstrată de SSR/SEO pentru dashboard. Next.js rămâne o alternativă validă dacă devine prioritar un backend Node.js integrat. React este interfața; Node.js este un runtime, nu o alternativă la React. În această propunere Node rulează build-ul, iar funcțiile Supabase folosesc Deno/TypeScript.

## Module

```text
src/
  app/                 # router, layout, navigație
  core/                # organizații, cazuri, surse, reguli, aprobări, istoric
  modules/
    medical-admin/
    distribution/
    transport/
  scenarios/           # date sintetice și rezultate de prezentare
supabase/
  migrations/          # scheme, RLS și politici storage versionate
  functions/           # operații privilegiate, AI și push
tests/                 # teste ale regulilor și limitelor de acces
```

Aceste directoare sunt planificate; structura se creează odată cu scaffold-ul.

## Contractul unui caz

Organizație, tip de scenariu, intrări, surse/versionare, rezultate extrase, verificări, excepții, rezultat propus și aprobare. Stări inițiale: draft → processing → needs_review → approved/rejected. Corectarea după aprobare creează o revizie care necesită aprobare nouă. Acțiunile externe cer autorizare și idempotency; AI nu le execută liber.

## Identitate: Supabase versus WorkOS

Supabase este preferat pentru un singur sistem de identitate integrat cu baza de date și RLS. API-ul MFA TOTP este gratuit. WorkOS AuthKit este o alternativă cu user management gratuit până la 1 milion de utilizatori activi lunar, dar conectarea identității la Supabase și verificarea permisiunilor ar trebui configurate și testate suplimentar. Enterprise SSO și alte produse WorkOS au tarifare separată.

Prima versiune folosește TOTP obligatoriu. Passkeys pot fi evaluate ulterior, inclusiv modul în care autentificarea lor satisface nivelul de asigurare cerut de politicile noastre; nu sunt declarate automat echivalente cu AAL2.

## Gratuit: limite asumate

- Supabase Free: 50.000 MAU, 500 MB DB, 1 GB fișiere, maximum două proiecte active; pauză după o săptămână de inactivitate. Backup-urile zilnice administrate sunt o facilitate Pro. Numărul de utilizatori nu este singurul factor de cost.
- Separare: dezvoltare locală; mediu demo sintetic separat de pilot. Dacă folosim două proiecte gratuite, ambele consumă limita de proiecte active.
- SMTP propriu este necesar pentru invitații/emailuri către utilizatori externi; serviciul implicit Supabase are restricții. Un furnizor gratuit și limitele lui se verifică la configurare, fără activarea automată a unui abonament.
- Hosting static Cloudflare: de verificat prin build/deploy și măsurarea cotelor. Nu se presupune disponibilitate garantată pe plan gratuit.
- Demo-ul cu rezultate pregătite funcționează fără cheie AI. AI live necesită furnizor, buget și limite explicite; gratuitatea nu este promisă.
- Domeniu propriu opțional; URL-ul furnizorului este suficient pentru prima demonstrație.
- Vercel Hobby nu este alegerea pentru această aplicație comercială: condițiile îl limitează la uz personal/necomercial.

## PWA

Manifest cu nume/iconițe, mod standalone, service worker, pagină offline și inbox intern. Cache numai pentru shell/assets. Pe iPhone/iPad, Web Push necesită aplicație adăugată pe Home Screen, iOS/iPadOS compatibil și permisiunea utilizatorului. Instalarea și push se verifică pe telefoane reale; nu se promit funcționare identică cu o aplicație nativă sau livrare garantată a notificărilor.

## Surse oficiale

- https://supabase.com/pricing
- https://supabase.com/docs/guides/auth/auth-mfa/totp
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/functions
- https://workos.com/pricing
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/pages/framework-guides/
- https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/
- https://vercel.com/docs/plans/hobby
