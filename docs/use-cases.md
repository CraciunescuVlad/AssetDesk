# Scenarii de utilizare

[← Înapoi la README](../README.md)

**Actori:** Angajat (`EMPLOYEE`), Responsabil IT (`IT_STAFF`), Manager (`MANAGER`).

## Use case 1: Atribuirea unui echipament și confirmarea primirii

**Actori:** Responsabil IT, Angajat

**Scop:** angajatul primește un echipament, iar predarea are o dovadă digitală.

**Precondiții:**
- responsabilul IT și angajatul au conturi active
- echipamentul are starea „Disponibil” și nu are nicio atribuire activă

**Flux principal:**
1. Responsabilul IT selectează un echipament din inventar, alege angajatul din listă și confirmă.
2. Sistemul creează atribuirea cu starea „În așteptare” și scrie în istoricul echipamentului cui a fost atribuit și de cine. Echipamentul rămâne „Disponibil”, dar nu mai poate fi atribuit altcuiva.
3. Angajatul se autentifică și vede pe dashboard atribuirea pe care trebuie să o confirme.
4. Angajatul verifică echipamentul primit și apasă „Confirm primirea”.
5. Sistemul marchează atribuirea „Confirmată”, salvează data confirmării, trece echipamentul „În uz” și scrie confirmarea în istoric.

**Fluxuri alternative:**
- **1a.** Echipamentul are deja o atribuire activă sau nu este „Disponibil” (e „În service” sau „Casat”): butonul de atribuire nu apare. Dacă cererea ajunge totuși la server, aceasta e respinsă cu un mesaj clar.
- **3a.** Responsabilul IT anulează atribuirea cât timp e încă „În așteptare”. Atribuirea devine „Anulată”, iar echipamentul poate fi atribuit din nou.
- **4a.** Angajatul refuză atribuirea, vezi [Use case 2](#use-case-2-refuzul-unei-atribuiri).

**Postcondiții:** echipamentul este „În uz”, atribuirea este „Confirmată”, iar istoricul conține atribuirea și confirmarea.

---

## Use case 2: Refuzul unei atribuiri

**Actori:** Angajat, Responsabil IT

**Scop:** angajatul poate refuza un echipament pe care nu l-a primit sau care nu e cel potrivit, iar responsabilul IT află de ce.

**Precondiții:** există o atribuire „În așteptare” pentru angajat.

**Flux principal:**
1. Angajatul deschide atribuirea de pe dashboard și apasă „Refuz”.
2. Angajatul scrie motivul refuzului și confirmă.
3. Sistemul marchează atribuirea „Refuzată”, salvează motivul și scrie refuzul în istoricul echipamentului.
4. Responsabilul IT vede atribuirea refuzată și motivul ei în lista de atribuiri.

**Postcondiții:** atribuirea este „Refuzată”, iar echipamentul rămâne „Disponibil” și poate fi atribuit din nou.

---

## Use case 3: Returnarea unui echipament defect

**Actori:** Responsabil IT, Angajat

**Scop:** echipamentul returnat ajunge în starea potrivită, iar starea fizică rămâne consemnată.

**Precondiții:** echipamentul este „În uz”, cu o atribuire „Confirmată”.

**Flux principal:**
1. Angajatul aduce echipamentul. Responsabilul IT înregistrează returnarea, alege starea fizică „Defectă” și adaugă observații.
2. Sistemul marchează atribuirea „Returnată”, trece automat echipamentul „În service” și scrie returnarea în istoric, împreună cu starea fizică. Cât timp e „În service”, echipamentul nu poate fi atribuit.
3. După reparație, responsabilul IT apasă „Marchează reparat”, iar echipamentul trece din „În service” în „Disponibil”.

**Fluxuri alternative:**
- **1a.** Starea fizică este „Bună” sau „Uzată”: echipamentul trece direct în „Disponibil” și poate fi atribuit din nou.

**Postcondiții:** atribuirea este „Returnată”, echipamentul este „În service” (sau „Disponibil” după reparație), iar starea fizică rămâne în istoric.

---

## Use case 4: Alerta de garanție și casarea unui echipament

**Actori:** Responsabil IT, Manager

**Scop:** garanțiile care expiră nu trec neobservate.

**Precondiții:** există echipamente cu garanția care expiră în următoarele 30 de zile.

**Flux principal:**
1. Responsabilul IT se autentifică și vede pe dashboard secțiunea „Garanții care expiră în 30 de zile”.
2. Alege un echipament și îi deschide detaliile.
3. Dacă echipamentul mai poate fi folosit și garanția a fost prelungită, editează echipamentul și schimbă data de expirare a garanției. Dacă e prea vechi, apasă „Casează” și scrie motivul.
4. Managerul vede alerta pe dashboard-ul lui, iar în istoricul echipamentului vede casarea, cine a făcut-o și de ce.

**Fluxuri alternative:**
- **3a.** Echipamentul este „În uz”: butonul „Casează” nu apare, iar dacă cererea ajunge totuși la server, aceasta e respinsă. Echipamentul trebuie întâi returnat.

**Postcondiții:** echipamentele casate rămân în registru cu starea „Casat” și nu mai pot fi atribuite sau modificate. Echipamentele cu garanția prelungită dispar din alerte.
