# Testdata (fiktive)

Alt i denne mappa er fiktivt. Personene i CV-ene finnes ikke, og telefonnumre og e-postadresser er oppdiktet (`@example.com`). Ekte CV-er skal aldri legges her.

## CV-er

| Fil | Person (fiktiv) | Fagfelt | Format |
|---|---|---|---|
| [cv/cv-1-sykepleie.txt](cv/cv-1-sykepleie.txt) | Ingrid Solheim-Vik | Helse (sykepleie) | TXT |
| [cv/cv-1-sykepleie.pdf](cv/cv-1-sykepleie.pdf) | Ingrid Solheim-Vik | Helse (sykepleie) | PDF (samme innhold som TXT) |
| [cv/cv-2-okonomi.txt](cv/cv-2-okonomi.txt) | Jonas Brekken Aas | Økonomi og administrasjon | TXT |
| [cv/cv-3-informatikk.txt](cv/cv-3-informatikk.txt) | Sara Nguyen Lie | IT og digitalisering | TXT |

PDF-versjonen er laget fra TXT-fila med macOS-verktøyet `cupsfilter`, slik at samme CV kan testes i begge formater.

## Annonser

Annonsene er ekte annonser fra finn.no, men de er skrevet om med egne ord. Navn, telefon og e-post til kontaktpersoner er fjernet. Kilde og dato står øverst i hver fil.

| Fil | Stilling | Passer til |
|---|---|---|
| [annonser/annonse-1-okonomi.txt](annonser/annonse-1-okonomi.txt) | Seniorrådgiver styringsinformasjon og analyse | cv-2-okonomi |
| [annonser/annonse-2-sykepleie.txt](annonser/annonse-2-sykepleie.txt) | Sykepleier i hjemmetjenesten | cv-1-sykepleie |
| [annonser/annonse-3-it.txt](annonser/annonse-3-it.txt) | Cyber Security Engineer | cv-3-informatikk |

## Testsett

Et testsett er én CV + én annonse + en fasit. Fasiten lister kravene i annonsen og om CV-en dekker hvert krav (dekket / delvis / mangler). Gruppa skriver fasiten selv i `fasit/` med [fasit/MAL.md](fasit/MAL.md) som mal, før appen kjøres på testsettet. Testsett 1–5 brukes i suksesskriteriene i briefen.
