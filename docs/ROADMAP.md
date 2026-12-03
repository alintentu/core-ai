# Lansarea CORE AI

## Organizare GitHub

Țintă: repository public alintentu/core-ai, asociat proiectului https://github.com/users/alintentu/projects/3.

Board propus: Backlog, Ready, In progress, Review, Done. Fiecare issue are rezultat și criterii de acceptare. Milestone-uri: Foundation, Medical demo, Pilot readiness. Câmpuri utile: prioritate, modul, milestone. Nu publicăm date comerciale sau documente ale prospecților în board.

Main protejat prin verificări obligatorii și PR-uri unde contul/planul permite. Pentru dezvoltator unic, nu cerem o aprobare imposibilă de la propriul autor. CI trebuie să poată trece înainte să devină obligatoriu. Inițial, repository public fără licență open-source.

## Issue 1 — Scaffold și CI

React/TypeScript/Vite, router, structură modulară, dependențe și versiune Node fixate, lockfile, exemplu de configurare fără secrete, comenzi documentate. CI: typecheck, lint, teste relevante și build; permisiuni minime. Include template PR și raportare bug. Acceptare: checkout curat instalabil și toate verificările trec.

## Issue 2 — Organizații și autentificare

Supabase local și migrații; invitații și roluri owner/admin/operator/viewer. TOTP cu enrollment/challenge și recuperare documentată. Acceptare: contul fără MFA nu accesează date protejate; două organizații nu pot citi/scrie datele sau fișierele celeilalte, nici prin API direct. Înregistrarea publică nu permite acces.

## Issue 3 — PWA desktop/mobil

Layout responsive, manifest, iconițe, service worker pentru assets și ecran offline. Acceptare: utilizabil pe desktop și telefon, instalabil pe dispozitivele țintă; răspunsurile autentificate nu sunt cache-uite offline.

## Issue 4 — Nucleu de cazuri și aprobare

Intrări, surse, rezultate validate, reguli, excepții, istoric și aprobare. Acceptare: aprobare numai de rol autorizat, revizie nouă după editare, imposibilitatea de a aproba cazuri cu verificări blocante nerezolvate. Modurile prezentare/live sunt vizibil distincte.

## Issue 5 — Demo medical administrativ

Proceduri fictive, trei cazuri: răspuns cu sursă, informație lipsă, informații contradictorii. Fără date despre pacienți și fără recomandări clinice. Acceptare: toate traseele sunt reproductibile; necunoscutul produce cerere de confirmare; ciornele nu sunt trimise automat. Primul contact este exploratoriu, procesul real nu este încă descoperit.

## Issue 6 — Inbox și notificări push

Evenimente persistate în inbox, abonare opțională per dispozitiv, expediere autorizată, payload generic, curățarea abonărilor expirate. Acceptare: notificare pe Android și iPhone instalat compatibil; refuzul permisiunii nu blochează aplicația; schimbarea utilizatorului sau organizației nu expune notificări străine.

## Issue 7 — Deploy și pregătire pilot

Medii separate demo/pilot, SMTP validat, secrete server-side, cote și bugete, loguri redactate, export/restore verificat și procedură de rollback. Acceptare: demonstrație online verificată; autentificare, izolare și recuperare testate. Nu activăm costuri sau introducem date reale fără o decizie explicită pentru pilot.

## După primul demo

Distribuție pentru a testa reutilizarea nucleului, apoi transport dacă există un prospect. Implementăm integrările după observarea fluxurilor. Măsurăm timpul până la rezultat corect, corecturile și excepțiile; economiile financiare se discută numai pe baza datelor pilotului.
