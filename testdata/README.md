# Testdata: fem fiktive testsett

**Alt i denne mappa er oppdiktet.** Personene, firmaene, skolene og stedet Fjordvik finnes ikke. Telefonnumrene (400 00 00x) og e-postadressene (`@example.com`) er falske, og det er ingen personnumre. Ekte CV-er skal aldri legges her.

## Settene

Hvert sett ligger i `sett-N-<yrke>/` og har fire filer:

- `cv.txt`: en oppdiktet student-CV på norsk
- `cv.pdf`: samme CV som PDF, for å teste PDF-opplasting
- `annonse.txt`: en oppdiktet stillingsannonse med 8 nummererte krav
- `fasit.md`: hvert krav med forventet status (dekket / delvis / mangler), linjen i `cv.txt` som begrunner det, og en kort begrunnelse

| Sett | Yrke | Søker (fiktiv) | Dekket | Delvis | Mangler |
|---|---|---|---|---|---|
| [1](sett-1-utvikler/fasit.md) | Utvikler (IT) | Sara Nguyen Lie, informatikkstudent | 5 | 1 | 2 |
| [2](sett-2-sykepleier/fasit.md) | Sykepleier | Ingrid Solheim-Vik, sykepleierstudent | 5 | 1 | 2 |
| [3](sett-3-butikkmedarbeider/fasit.md) | Butikkmedarbeider | Emil Tangen Rød, markedsføringsstudent | 4 | 2 | 2 |
| [4](sett-4-regnskapsmedarbeider/fasit.md) | Regnskapsmedarbeider (økonomi) | Jonas Brekken Aas, økonomistudent | 4 | 2 | 2 |
| [5](sett-5-tomrerlaerling/fasit.md) | Tømrerlærling (håndverk) | Henrik Myrvang Lunde, idrettsstudent | 2 | 2 | 4 |

Hvert sett har minst ett krav av hver status. Sett 5 har flest «mangler», fordi søkeren bytter fagfelt.

## Slik brukes settene

Suksesskriteriet i briefen er at appen for sett 1–5 finner minst 80 % av kravene i fasiten, og at minst 80 % av dem får riktig status. Fasitene er laget før appen finnes, så de måler KI-en og ikke omvendt. Er gruppa uenig i en status, rettes fasiten, og endringen forklares i commit-meldingen.

## PDF-ene

`cv.pdf` lages fra `cv.txt` med [lag-pdf.sh](lag-pdf.sh), som bruker macOS-verktøyet `cupsfilter` (ingen ekstra pakker):

```bash
sh testdata/lag-pdf.sh
```

Uten Mac: åpne `cv.txt` i Word eller LibreOffice og velg «Eksporter som PDF». Kjør skriptet på nytt hver gang en `cv.txt` endres, så PDF-en og linjenumrene i fasiten stemmer.

Når teksten hentes ut av PDF-ene, kommer noen linjer i en annen rekkefølge enn i TXT-fila. Det er nyttig å teste mot.
