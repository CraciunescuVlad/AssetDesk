# Arhitectură — Gestiunea activelor IT

> Intent: [`it-asset-management.prd.md`](it-asset-management.prd.md) · Status: decis v1 · 2026-11-04
> Document de decizii la nivel înalt. Planul pe tichete vine ulterior (`piv-plan-implementation`).
> **Notă:** identificatorii din cod (enum-uri, roluri, stări) sunt în engleză, ca în acest document. Etichetele românești pentru UI sunt în `.claude/references/equipment-lifecycle.md`.

## Problem & goals

Responsabilul IT al unei firme mici trebuie să poată spune oricând **ce echipament există, la cine se află, în ce stare e și ce s-a întâmplat cu el**, cu dovada predării. Fiecare decizie de mai jos e judecată după trei criterii:
1. **regulile să fie imposibil de ocolit**: serie unică, confirmare obligatorie, tranziții valide, istoric complet;
2. **o echipă de 3 studenți să poată lucra în paralel** fără să se blocheze unii pe alții;
3. **simplitate**: tot ce se poate explica ușor la prezentare.

## Approaches considered

| | Abordare | Pro | Contra |
|---|---|---|---|
| **A ✅** | SPA React + API REST Spring Boot, două aplicații separate în același repo | Corespunde stack-ului cerut. Frontend-ul și backend-ul se lucrează în paralel pe baza unui contract API. | CORS și autentificare între două origini |
| B | React compilat și servit de Spring Boot (un singur artefact) | Un deploy, fără CORS | Build încâlcit, cuplare între echipe |
| C | Pagini generate de server (Thymeleaf) | Cel mai simplu | Nu respectă cerința de React |

**Ales: A.** Echipa e împărțită pe frontend și backend, iar A e singura variantă care permite ca fiecare să lucreze independent.

## Recommended approach

Un monorepo cu `backend/` (Spring Boot, API REST JSON) și `frontend/` (React SPA). Backend-ul e **singura sursă de adevăr pentru reguli**: unicitatea seriei, tranzițiile de stare, permisiunile pe roluri și scrierea în audit se fac exclusiv acolo. Frontend-ul doar afișează și trimite cereri. Comunicarea se face prin JSON peste HTTP, cu un token JWT în header.

```
React SPA (Vite)  ──HTTP/JSON + Bearer JWT──▶  Spring Boot API  ──JPA──▶  MySQL
                                               ├─ Security (JWT, roluri)
                                               ├─ Servicii (reguli + mașina de stări)
                                               └─ AuditLog (append-only)
```

## Key decisions

### Stack & libraries

| Zonă | Alegere | De ce / alternative |
|---|---|---|
| Backend | **Java 21 + Spring Boot 3, Maven** | Cerința echipei. Maven are mai multe tutoriale decât Gradle. |
| Persistență | **Spring Data JPA + MySQL 8** | Datele sunt clar relaționale |
| Migrări | **Flyway** | Schema e versionată în Git și toți trei au aceeași bază de date. Alternativa `ddl-auto=update` e respinsă: nu e reproductibilă. |
| Securitate | **Spring Security + JWT (jjwt), BCrypt** | Standard pentru SPA + REST. Sesiunea cu cookie e mai greu de configurat între două origini. |
| Validare | **Bean Validation** (`@Valid`) | Vine inclus |
| Documentare API | **springdoc-openapi (Swagger UI)** | Contractul API e vizibil pentru colegul de frontend fără să citească cod Java |
| Teste backend | **JUnit 5 + Spring Boot Test (MockMvc)** | Vine inclus |
| Frontend | **React + Vite, React Router, Axios** | Varianta simplă. Fără Redux: starea globală e doar utilizatorul logat, care încape într-un Context. |
| UI kit | **TBD — echipa de frontend alege** (ex. MUI sau Bootstrap) | Decizie ușor de schimbat |
| PDF (opțional) | **OpenPDF** | Gratuit, simplu |
| Export Excel (opțional) | **Apache POI** (CSV se scrie manual) | Standardul în Java |
| Bază de date locală | **MySQL în `docker-compose.yml`** | Aceeași versiune pentru toți. Alternativa e MySQL instalat local de fiecare. |

### Data model (forma, nu coloanele)

```
Department 1──* User (rol: EMPLOYEE | IT_STAFF | MANAGER)
User 1──* Assignment *──1 Equipment
Equipment 1──* AuditLog
Equipment 1──* Incident (opțional) *──1 User (raportor)
```

- **Equipment:** tip (LAPTOP, DESKTOP, MONITOR, PHONE, PRINTER, OTHER), marcă, model, **serie (UNIQUE în baza de date)**, dată achiziție, dată expirare garanție, stare, observații.
- **Assignment:** echipament, angajat, cine a atribuit, data atribuirii, data confirmării, data returnării, **status** (`PENDING` → `CONFIRMED` | `REFUSED` | `CANCELLED`; `CONFIRMED` → `RETURNED`), starea fizică la returnare, motivul refuzului sau observații.
- **AuditLog:** echipament, utilizator, acțiune, stare veche → stare nouă, detalii, timestamp. **Doar inserare**, fără update sau delete expus.

### Mașina de stări a echipamentului (decizie greu de schimbat ulterior)

```
            confirmare angajat
AVAILABLE ────────────────────▶ IN_USE
    ▲  ▲ ◀── returnare GOOD/WORN ─┘ │
    │  │                             │ returnare DEFECTIVE
    │  └──────── reparat ────────────┤
    │                                ▼
    └───── trimis în service ──▶ IN_SERVICE
AVAILABLE / IN_SERVICE ──▶ RETIRED   (stare finală)
```

| Din → în | Permis? | Declanșator |
|---|---|---|
| AVAILABLE → IN_USE | ✅ | **doar** prin confirmarea atribuirii de către angajat |
| IN_USE → AVAILABLE | ✅ | returnare cu stare GOOD sau WORN |
| IN_USE → IN_SERVICE | ✅ | returnare cu stare DEFECTIVE (automat) |
| AVAILABLE → IN_SERVICE | ✅ | responsabil IT |
| IN_SERVICE → AVAILABLE | ✅ | responsabil IT (reparat) |
| AVAILABLE / IN_SERVICE → RETIRED | ✅ | responsabil IT, cu motiv obligatoriu |
| IN_USE → RETIRED | ❌ | echipamentul trebuie mai întâi returnat |
| RETIRED → orice | ❌ | stare finală |

Regulile sunt definite **într-un singur loc**: un enum `EquipmentStatus` și o hartă a tranzițiilor permise, folosite de un singur serviciu. Orice schimbare de stare trece prin el și scrie automat în `AuditLog`.

**Regulă suplimentară:** un echipament are **cel mult o atribuire activă** (`PENDING` sau `CONFIRMED`). Cât timp atribuirea așteaptă confirmarea, echipamentul rămâne `AVAILABLE`, dar nu mai poate fi atribuit altcuiva.

### Reguli de business (răspunsurile la întrebările deschise din PRD)

| Întrebare | Decizie |
|---|---|
| Poate angajatul refuza o atribuire? | **Da**, cu motiv obligatoriu. Atribuirea devine `REFUSED`, iar echipamentul rămâne `AVAILABLE`. |
| Dacă angajatul nu confirmă niciodată? | Nu expiră automat. Apare în lista „În așteptare”, iar responsabilul IT o poate **anula**. |
| Valorile stării fizice la returnare | `GOOD`, `WORN`, `DEFECTIVE`. `DEFECTIVE` trimite automat în `IN_SERVICE`. |
| Mai multe echipamente per angajat? | **Da.** |
| Cine casează? | **Doar responsabilul IT**, cu motiv. Managerul vede casările în istoric. |
| Alerte de garanție | **Doar în aplicație**: un widget în dashboard plus o pagină dedicată, prin interogare la cerere (`garanție între azi și azi+30`). Fără email și fără job programat. |
| Departamente | O listă fixă, introdusă prin migrarea Flyway |
| Crearea utilizatorilor | **Responsabilul IT creează conturile.** Nu există înregistrare publică. Conturi demo pentru fiecare rol se încarcă prin migrare. |

### Roluri și permisiuni

| Acțiune | EMPLOYEE | IT_STAFF | MANAGER |
|---|---|---|---|
| Vede echipamentele proprii, confirmă/refuză atribuiri | ✅ | — | — |
| Raportează incident (opțional) | ✅ | — | — |
| Creează/editează echipamente, atribuie, returnează, schimbă stări, casează | — | ✅ | — |
| Gestionează utilizatori | — | ✅ | — |
| Vede tot inventarul, istoricul și alertele | — | ✅ | ✅ (doar citire) |
| Statistici și export (opțional) | — | ✅ | ✅ |

Permisiunile sunt verificate **în backend**, cu `@PreAuthorize` pe controlere, plus verificarea proprietarului: un angajat confirmă doar atribuirile lui. Frontend-ul ascunde butoanele doar pentru confort. Asta nu e o măsură de securitate.

### Boundaries & contracts

- **Autentificare:** `POST /api/auth/login` → JWT valabil câteva ore, cu `userId` și `rol` în token. Fără refresh token, pentru simplitate: când token-ul expiră, utilizatorul se loghează din nou.
- **Secrete:** cheia JWT și parola bazei de date vin din **variabile de mediu** (`.env` ignorat de Git, cu un `.env.example` comis). Niciun secret nu se comite în cod.
- **CORS:** sunt permise doar originile frontend-ului (dev: `http://localhost:5173`).
- **Formatul erorilor:** un `@RestControllerAdvice` global întoarce mereu `{ "status", "error", "message", "fieldErrors"? }`. Coduri: `400` validare, `401/403` autentificare/permisiuni, `404` negăsit, `409` conflict (serie duplicată, tranziție invalidă, atribuire activă existentă).
- **Grupuri de endpoint-uri** (contractul dintre frontend și backend, detaliat în Swagger):
  `/api/auth` · `/api/users` · `/api/departments` · `/api/equipment` (+ `/{id}/send-to-service`, `/{id}/repair`, `/{id}/retire`, `/{id}/history`) · `/api/assignments` (+ `/{id}/confirm`, `/{id}/refuse`, `/{id}/cancel`, `/{id}/return`) · `/api/me/assignments` · `/api/alerts/warranty` · opționale: `/api/incidents`, `/api/reports`, `/api/export`
- **Servicii externe:** niciunul.

### Other

- **Structura repo-ului:** `backend/` și `frontend/` în același repo GitHub, plus `docker-compose.yml` și `README.md` la rădăcină.
- **Fluxul Git:** un branch per funcționalitate, Pull Request cu review de la un coleg înainte de merge în `main`.
- **Testare:** teste unitare obligatorii pe **mașina de stări** și pe **regulile de atribuire**, adică exact regulile pe care se bazează ipoteza din PRD. Teste MockMvc pe permisiuni (un angajat primește 403 pe operațiunile IT). Frontend-ul se testează manual în MVP.

### Împărțirea pe echipă

| Persoană | Responsabil de | Prima sarcină |
|---|---|---|
| **Fullstack** | Spike-ul de autentificare cap-coadă, configurarea repo-ului și a `docker-compose`, apoi opționalele (PDF, export, statistici) cap-coadă | Spike JWT (vezi mai jos) |
| **Backend** | Entități + Flyway, mașina de stări, servicii de atribuire și returnare, audit, alerte, Swagger | Modelul de date + migrarea inițială + endpoint-uri CRUD pentru echipamente |
| **Frontend** | Layout, rutare pe roluri, paginile: login, inventar, detaliu echipament + istoric, atribuiri, „Echipamentele mele”, dashboard + alerte | Layout + login + rutare, folosind date mock până e gata API-ul |

Contractul dintre ei e **Swagger-ul**. Backend-ul publică endpoint-urile devreme, chiar cu implementare goală, ca frontend-ul să nu aștepte.

## Missing pieces

- Repo-ul GitHub, cu cele două proiecte inițializate și `docker-compose` pentru MySQL
- Configurarea Spring Security + JWT, cea mai fragilă parte
- Migrarea Flyway inițială: schema, departamentele, conturile demo pentru fiecare rol, câteva echipamente (unele cu garanția la limită, pentru demo)
- Handler-ul global de erori, cu formatul comun
- Clientul Axios din frontend, cu interceptor care atașează token-ul și redirecționează la login la `401`

## Spikes & experiments

```
Question:      Funcționează autentificarea JWT cap-coadă între React și Spring Boot (CORS + roluri)?
Spike:         login → token → o rută GET protejată doar pentru IT_STAFF,
               apelată din React; un EMPLOYEE primește 403. Timebox: 1–2 zile.
Decision rule: merge → restul echipei construiește peste el.
               se blochează > 2 zile → trecem temporar pe HTTP Basic + sesiune
               și revenim la JWT după MVP.
```

Alte decizii nu au nevoie de spike. Restul alegerilor se pot schimba ușor ulterior.

## Open questions

- [ ] **Biblioteca de UI pentru frontend** (MUI / Bootstrap / alta): decide colegul de frontend în prima săptămână.
- [ ] **Unde se face demo-ul:** local sau pe un server (Render/Railway)? Dacă e pe server, mai e nevoie de config de deploy. Se decide după MVP.
- [ ] **Durata de valabilitate a JWT** (ex. 8h): se stabilește în spike.
- [ ] **Procesul-verbal PDF:** ce conținut și ce format cere profesorul, dacă există un model?
