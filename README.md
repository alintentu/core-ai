# CORE AI

Platformă modulară pentru demonstrații și piloți de digitalizare: documente, reguli, AI și validare umană.

## Stare

Inițializare și decizii de arhitectură. Aplicația, autentificarea, notificările și infrastructura nu sunt încă implementate sau publicate.

## Decizii confirmate

- Repository public: `alintentu/core-ai`; numele produsului: CORE AI.
- Acces numai prin invitație; fiecare organizație își vede propriile date.
- Desktop și mobil, cu instalare PWA și notificări opționale.
- Costuri zero la început; fără activarea abonamentelor sau consumului AI plătit implicit.
- Cod public fără licență open-source, deocamdată. Publicarea nu acordă o licență generală de reutilizare comercială.
- Date exclusiv sintetice în demo-uri și în exemplele publice.

## Stack propus

React + TypeScript + Vite; Supabase PostgreSQL/Auth/Storage și Edge Functions; aplicație PWA cu manifest, service worker și Web Push. Hosting static pe Cloudflare Workers, în limita planului gratuit. Alegerea finală a serviciilor externe se verifică printr-un test de integrare înainte de lansare.

Node.js este instrumentul de dezvoltare/build; Supabase Edge Functions folosesc runtime Deno/TypeScript. Un serviciu Node.js separat se introduce când există o nevoie concretă de joburi sau biblioteci incompatibile.

## Documentație

- [Arhitectură și decizii](docs/ARCHITECTURE.md)
- [Etape și criterii de acceptare](docs/ROADMAP.md)
- [Securitate](SECURITY.md)
- [Reguli pentru contribuții și agenți](AGENTS.md)

## Pornire

Nu există încă o comandă de rulare: scaffold-ul aplicației urmează după inițializarea repository-ului și alinierea deciziilor. Documentația nu reprezintă funcționalități deja livrate.
