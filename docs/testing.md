# Testare

[← Înapoi la README](../README.md)

Aici am trecut ce am testat până acum, cu ce date, ce a ieșit și ce probleme am găsit pe parcurs. Deocamdată testarea e făcută manual.

## Cum am testat

- Am pornit MySQL din Docker și backend-ul. La prima pornire, Flyway creează tabelele (`V1__init_schema.sql`) și încarcă datele de probă (`V2__seed_data.sql`).
- Endpoint-urile le-am apelat cu `curl`  și ne-am uitat la codul HTTP și la mesajul primit.
- Ca să fim siguri că datele chiar ajung în baza de date, după unele operații ne-am uitat direct în MySQL și am repornit backend-ul.

Exemplu de apel:

```bash
curl -X POST http://localhost:8080/api/equipment \
  -H "Content-Type: application/json" \
  -d '{"type":"LAPTOP","brand":"Asus","model":"ExpertBook B5","serialNumber":"ASB5-0011","purchaseDate":"2026-11-20","warrantyEndDate":"2028-11-20","notes":"Pentru contabilitate"}'
```

## Date de probă

Le încarcă automat migrarea `V2__seed_data.sql`, așa că oricine pornește proiectul are aceleași date.

**Utilizatori** (toți au aceeași parolă de test, salvată ca hash BCrypt):

| Nume | Email | Rol | Departament |
|---|---|---|---|
| Andrei Popescu | it@assetdesk.ro | IT_STAFF | IT |
| Elena Ionescu | manager@assetdesk.ro | MANAGER | Financiar |
| Mihai Georgescu | angajat@assetdesk.ro | EMPLOYEE | Vânzări |
| Ioana Dumitrescu | angajat2@assetdesk.ro | EMPLOYEE | Marketing |
| Radu Stan | angajat3@assetdesk.ro | EMPLOYEE | Resurse umane |

**Echipamente:** 10 bucăți, alese ca să acopere toate tipurile și stările:

- 6 disponibile, 2 în uz (laptopul Dell și monitorul Samsung, la Mihai), unul în service (Galaxy A54) și unul casat (imprimanta Brother);
- 3 au garanția setată relativ la data curentă (`CURDATE() + 5/12/25 zile`), ca să apară mereu în alerte, indiferent când rulăm;
- 3 au garanția deja expirată (monitorul LG, telefonul Galaxy A54 și imprimanta Brother) și nu trebuie să apară în alerte;
- restul au date fixe de expirare în 2027, așa că, pe măsură ce se apropie, intră și ele în fereastra de 30 de zile (prima e tastatura Logitech, din 21 decembrie 2026).

**Atribuiri:** 2 confirmate (la Mihai) și una în așteptare (laptopul HP pentru Ioana). Laptopul HP rămâne AVAILABLE până când Ioana confirmă primirea. E intenționat: un echipament trece „în uz” doar după confirmare.

## Scenarii și rezultate

### Echipamente

| # | Scenariu | Ce am trimis | Rezultat așteptat | Rezultat obținut |
|---|---|---|---|---|
| E1 | Lista completă | `GET /api/equipment` | 200, toate echipamentele | 200, 10 echipamente |
| E2 | Filtru după stare | `?status=AVAILABLE` | doar cele disponibile | 6 rezultate |
| E3 | Filtru după tip | `?type=LAPTOP` | doar laptopuri | 3 rezultate |
| E4 | Căutare | `?search=dell` | potrivire după marcă, model sau serie, fără să conteze literele mari | DL5440-0001 și DLOPT-0004 |
| E5 | Detalii echipament | `GET /api/equipment/1` | datele + cui e atribuit | 200, apare „Mihai Georgescu” cu atribuirea CONFIRMED |
| E6 | Echipament care nu există | `GET /api/equipment/999` | 404 | 404, „Echipamentul cu id-ul 999 nu există.” |
| E7 | Filtru cu valoare greșită | `?status=STRICAT` | 400 | 400, „Valoarea „STRICAT” nu este validă pentru „status”.” |
| E8 | Adăugare corectă | laptop Asus, seria ASB5-0011 | 201, starea AVAILABLE | 201, primește id 11 și starea AVAILABLE |
| E9 | Serie duplicată | seria DL5440-0001 | 409 | 409, „Există deja un echipament cu seria DL5440-0001.” |
| E10 | Serie duplicată cu spații | `"  ASB5-0011 "` | 409 (seria se curăță de spații) | 409 |
| E11 | Serie duplicată cu litere mici | `dl5440-0001` | 409 | 409 |
| E12 | Formular gol | toate câmpurile goale | 400 cu eroare pe fiecare câmp obligatoriu | 400, `fieldErrors` pe type, brand, model, serialNumber, purchaseDate |
| E13 | Data achiziției în viitor | `2027-05-01` | 400 | 400, „Data achiziției nu poate fi în viitor.” |
| E14 | Garanția înainte de achiziție | achiziție 2025, garanție 2024 | 400 | 400, mesaj clar despre garanție |
| E15 | Tip inexistent | `"type":"TABLETA"` | 400 | 400, dar cu mesaj general (vezi „Probleme găsite la testare”) |
| E16 | JSON stricat | `{"type":` | 400 | 400, „Cererea nu are un format valid.” |
| E17 | Editare | observații noi la laptopul HP | 200, salvat în DB | 200, `updatedAt` se schimbă |
| E18 | Editare cu seria altui echipament | seria LNT14-0002 pe echipamentul 3 | 409 | 409 |
| E19 | Editarea unui echipament casat | `PUT /api/equipment/9` | 409 | 409, „Echipamentul este casat și nu mai poate fi modificat.” |

### Utilizatori și departamente

| # | Scenariu | Ce am trimis | Rezultat așteptat | Rezultat obținut |
|---|---|---|---|---|
| U1 | Lista angajaților | `GET /api/users?role=EMPLOYEE` | doar angajații | 3 angajați |
| U2 | Departamentele | `GET /api/departments` | lista, sortată | 5 departamente, în ordine alfabetică |
| U3 | Cont nou | Cristina Marin, email cu litere mari | 201, email salvat cu litere mici, parola criptată | 201, în DB parola începe cu `$2a$10$` (BCrypt) |
| U4 | Email folosit deja | it@assetdesk.ro | 409 | 409, „Există deja un cont cu email-ul it@assetdesk.ro.” |
| U5 | Date greșite | nume gol, email invalid, parolă de 3 caractere, fără departament | 400 cu erori pe câmpuri | 400, 4 erori pe câmpuri (câte una pentru fiecare) |
| U6 | Departament inexistent | `departmentId: 99` | 404 | 404 |
| U7 | Editare fără parolă | mutat Radu Stan în departamentul IT | 200, parola rămâne aceeași | 200 |

### Atribuiri și alerte

| # | Scenariu | Ce am trimis | Rezultat așteptat | Rezultat obținut |
|---|---|---|---|---|
| A1 | Atribuiri în așteptare | `GET /api/assignments?status=PENDING` | atribuirea pentru Ioana | 200, o atribuire |
| A2 | Atribuire inexistentă | `GET /api/assignments/999` | 404 | 404 |
| A3 | Alerte de garanție | `GET /api/alerts/warranty` | garanțiile care expiră în 30 de zile, cea mai apropiată prima | 3 alerte (5, 12 și 25 de zile), la data testării (2 decembrie 2026). Echipamentele cu garanția deja expirată și cel casat nu apar |

### Persistența datelor

| # | Scenariu | Rezultat |
|---|---|---|
| P1 | Prima pornire pe o bază goală | Flyway aplică V1 și V2, tabelele și datele de probă apar |
| P2 | Ce am adăugat sau modificat apare în MySQL | `SELECT` direct în baza de date: echipamentul 11 și noile observații de la echipamentul 3 sunt salvate |
| P3 | Repornirea backend-ului | Flyway spune „Schema is up to date”, datele rămân (11 echipamente) |
| P4 | Seria unică și în baza de date | Coloana `serial_number` are constrângere `UNIQUE`. Chiar dacă verificarea din cod ar fi ocolită, MySQL refuză duplicatul |


**Probleme găsite la testare:**

- **Valoare greșită la un câmp de tip enum (E15).** Utilizatorul primește doar „Cererea nu are un format valid”, fără să afle care câmp e greșit. Din interfață nu se poate ajunge aici, pentru că tipul se alege dintr-o listă. Contează doar pentru cine apelează API-ul direct.
