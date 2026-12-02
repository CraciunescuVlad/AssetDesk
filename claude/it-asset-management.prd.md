# PRD — Gestiunea activelor IT pentru companii mici și mijlocii

> **Context:** proiect de facultate (Tehnologii Web). Firma și utilizatorii sunt ipotetici, așa că toate dovezile sunt **presupuneri**, marcate explicit.
> **Status:** draft v1 · 2026-11-04
> **Ce nu e aici:** deciziile tehnice (stack, model de date, securitate, testare). Ele se iau în `plan-architecture`.

---

## 1. Problem Statement

Într-o firmă de 30–200 de angajați, evidența echipamentelor IT o ține de obicei o singură persoană, responsabilul IT, care face în paralel și suport, și achiziții. Echipamentele circulă între angajați, birou și acasă. Nicio sursă de adevăr nu poate spune sigur **ce echipament există, la cine se află, în ce stare e și ce s-a întâmplat cu el**.

**Costul problemei nerezolvate:**
- echipamente pierdute sau nereturnate la plecarea angajaților;
- reparații plătite din buzunar pentru că garanția a expirat neobservată;
- dispute de tipul „nu am primit niciodată laptopul ăsta”, fără dovadă de predare;
- timp pierdut reconstituind istoricul unui echipament.

## 2. Evidence

| Afirmație | Status |
|---|---|
| Firmele mici țin evidența în Excel și pe procese-verbale de hârtie | **Presupunere.** De validat prin 2–3 discuții cu responsabili IT. |
| Excel-ul permite serii duplicate și stări incoerente | **Presupunere** plauzibilă, verificabilă pe orice fișier real. |
| Garanțiile expiră neobservate | **Presupunere.** De validat. |
| Munca hibridă crește circulația echipamentelor în afara biroului | **Presupunere.** |

## 3. Thesis (de ce să construim asta)

- **De ce:** fără o evidență strictă, firma pierde bani pe echipamente lipsă și pe reparații care trebuiau acoperite de garanție, iar responsabilul IT nu poate dovedi nimic.
- **De ce acum:** cu munca hibridă, echipamentele pleacă acasă cu oamenii, iar fluctuația de personal e mare.
- **De ce ar renunța la ce folosesc acum:** **Excel-ul e prea permisiv**, pentru că nu impune reguli. **Uneltele ITAM mari** (de ex. Snipe-IT, GLPI) **sunt prea complexe** pentru o firmă mică. Aplicația stă la mijloc: **reguli stricte fără configurare grea**:
  - o serie nu poate exista de două ori;
  - un echipament nu e „la cineva” până când acel om nu confirmă primirea;
  - un echipament nu poate sări în stări imposibile (de ex. casat → în uz);
  - orice modificare rămâne în istoric.

## 4. Hypothesis

```
Credem că un registru cu reguli stricte (serie unică, confirmare digitală la predare,
tranziții de stare controlate, istoric de audit) îi va face pe responsabilii IT din
firmele mici să renunțe la Excel ca sursă de adevăr, astfel încât să poată spune
oricând la cine e un echipament și să aibă dovada predării.

Avem DREPTATE dacă: un responsabil IT poate răspunde la „unde e echipamentul X și
cine l-a avut înainte?” în sub 30 de secunde, iar 100% din atribuiri au confirmarea
angajatului. Fereastra: demo / testare cu date realiste.

Ne-am ÎNȘELAT dacă: utilizatorii țin în paralel un Excel „pentru siguranță”, ocolesc
confirmarea digitală (de ex. responsabilul confirmă în locul angajatului) sau
consideră regulile de tranziție o piedică și cer să fie dezactivate.
```

## 5. Target User & JTBD

**Utilizator principal: Responsabilul IT.** Gestionează echipamentele, face atribuiri și returnări, schimbă stări și primește alertele.
> *Când un angajat nou începe sau unul pleacă, vreau să predau sau să recuperez echipamentele cu o dovadă clară, ca să știu mereu ce am în inventar și la cine.*

**Utilizator secundar: Angajatul.** Vede ce echipamente are în grijă și confirmă digital primirea.
> *Când primesc un echipament, vreau să confirm rapid ce am primit, ca să nu fiu tras la răspundere pentru ceva ce nu am.*

**Utilizator secundar: Managerul.** Are vizibilitate, adică vede cine ce are și ce garanții expiră. Nu face operațiuni zilnice.
> *Când planific bugetul sau un audit, vreau să văd starea parcului IT, ca să decid ce înlocuim.*

**Pentru cine NU este:**
- firme mari, cu departamente IT dedicate și procese ITIL complete;
- echipe care au nevoie de gestiunea licențelor software;
- contabilitate (amortizare, mijloace fixe).

## 6. MVP

Cea mai subțire linie care demonstrează ipoteza cap-coadă:

1. **Autentificare cu cele trei roluri** (angajat, responsabil IT, manager), fiecare văzând doar ce îi corespunde.
2. **Registru de echipamente.** Responsabilul IT adaugă și editează echipamente, iar o serie duplicată e respinsă.
3. **Atribuire cu confirmare.** Responsabilul atribuie un echipament unui angajat. Echipamentul trece în „în uz” **doar după** ce angajatul confirmă din contul lui.
4. **Returnare.** Responsabilul înregistrează returnarea și starea fizică constatată, iar echipamentul revine în „disponibil” (sau merge în service).
5. **Tranziții de stare controlate:** disponibil ↔ în uz, disponibil/în uz → în service → disponibil, orice → casat. **Casat e stare finală.** Tranzițiile invalide sunt refuzate.
6. **Istoric de audit** pe fiecare echipament: cine, ce, când, din ce stare în ce stare.
7. **Alerte de garanție** pentru echipamentele a căror garanție expiră în următoarele 30 de zile.

**Opționale (după MVP, în ordinea valorii):**
1. Raportarea incidentelor tehnice de către angajat.
2. Proces-verbal de predare-primire PDF, generat la confirmare.
3. Export CSV/Excel.
4. Statistici pe departamente pentru manager.

**Uși ireversibile vs. reversibile** *(de discutat în `plan-architecture`)*:
- **Ireversibile (one-way):** modelul stărilor și al istoricului de audit (istoricul nu se poate reconstitui retroactiv) și modelul rolurilor. Decideți-le atent de la început.
- **Reversibile (two-way):** alertele, PDF-urile, exporturile, statisticile. Se pot adăuga sau schimba oricând.

## 7. Success Metrics

| Metrică | Țintă | Cum se măsoară |
|---|---|---|
| Serii duplicate în sistem | 0 | Încercare de adăugare duplicată în demo → respinsă |
| Atribuiri active fără confirmarea angajatului marcate „în uz” | 0 | Verificare în date / scenariu de test |
| Tranziții de stare invalide acceptate | 0 | Scenariu de test pe fiecare tranziție interzisă |
| Timp până la răspunsul „unde e X și cine l-a avut?” | < 30 s | Cronometrat în demo |
| Echipamente cu garanție < 30 zile care apar în alerte | 100% | Date de test cu garanții la limită |
| Modificări de echipament fără intrare în istoric | 0 | Comparație istoric vs. operațiuni din demo |

## 8. Non-goals

- Gestiunea **licențelor software**.
- **Contabilitate**: amortizare, valoare contabilă, mijloace fixe.
- **Descoperire sau monitorizare automată prin rețea**: agenți, scanare.
- Gestiunea consumabilelor (toner, cabluri etc.).
- Aplicație mobilă nativă.
- Mai multe firme în aceeași instanță (multi-tenant).

## 9. Open Questions

> ✅ Toate întrebările de mai jos au primit răspuns în [`architecture.md`](architecture.md), secțiunea „Reguli de business”.

- [ ] Poate un angajat **refuza** o atribuire (de ex. echipament defect)? Dacă da, unde ajunge echipamentul?
- [ ] Ce se întâmplă dacă angajatul **nu confirmă** niciodată? Expiră atribuirea după X zile?
- [ ] La returnare, ce valori are **starea fizică** (ex. bună / uzată / defectă)? O stare „defectă” trimite automat în service?
- [ ] Un angajat poate avea **mai multe echipamente** simultan? *(presupunem că da)*
- [ ] Cine poate **casa** un echipament: doar responsabilul IT sau e nevoie de aprobarea managerului?
- [ ] Alertele de garanție sunt doar **în aplicație** sau și pe email?
- [ ] Ce câmpuri are un echipament: tip, marcă, model, serie, dată achiziție, garanție, altele?
- [ ] Departamentele sunt o listă fixă sau gestionabilă din aplicație?
- [ ] Cum sunt creați utilizatorii: îi adaugă responsabilul IT sau există înregistrare?
