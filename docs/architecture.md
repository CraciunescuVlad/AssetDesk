# Arhitectura aplicației

[← Înapoi la README](../README.md)

Aplicația are trei componente care rulează separat:

1. **Frontend**: o aplicație React care rulează în browser
2. **Backend**: un API REST scris în Spring Boot
3. **Baza de date**: MySQL

Frontend-ul și backend-ul comunică prin **HTTP cu JSON**


Am ales această variantă pentru că echipa e împărțită pe frontend și backend, și ne permite să lucrăm independent

```mermaid
flowchart LR
    FE[React<br/>în browser]
    subgraph BE[Spring Boot]
        SEC[Securitate<br/>JWT · roluri]
        CTRL[Controllere]
        SRV[Servicii<br/>reguli · mașina de stări]
        REPO[Repository-uri]
        SEC --> CTRL --> SRV --> REPO
    end
    DB[(MySQL)]

    FE -- "HTTP/JSON + JWT" --> SEC
    REPO --> DB
```

Diagrama arată arhitectura finală. În prototip, stratul de securitate cu JWT nu e încă implementat (vezi [Securitate](#securitate)).

## Ce este implementat în faza curenta

| Funcționalitate | Stare |
|---|---|
| Registrul de echipamente: listare, filtre, căutare, detalii, adăugare, editare | implementat (frontend + backend + DB) |
| Utilizatori: listare, creare, editare cont; listarea departamentelor | implementat (frontend + backend + DB) |
| Alerte pentru garanțiile care expiră în 30 de zile | implementat (frontend + backend + DB) |
| Atribuiri: listare și detalii | implementat |
| Atribuiri: creare, confirmare, refuz, anulare, returnare | doar în frontend, endpoint-urile din backend urmează |
| Login cu JWT și verificarea rolurilor în backend | urmează 

## Backend

Codul este împărțit **pe domenii**. Fiecare domeniu are propriul controller, serviciu, repository și entități.

| Domeniu | Ce conține |
|---|---|
| `auth` | login; momentan doar configurarea Spring Security (BCrypt, CORS) |
| `users` | utilizatori, roluri, departamente |
| `equipment` | echipamentele |
| `assignments` | atribuire, confirmare, refuz, anulare, returnare |
| `audit` | istoricul operațiunilor |
| `alerts` | alertele de garanție |
| `common` | handler-ul global de erori și excepțiile noastre (`NotFoundException`, `ConflictException`, `BadRequestException`) |

O cerere trece prin aceleași straturi în fiecare domeniu:

- **Controller**: primește cererea HTTP, validează datele cu `@Valid` și apelează serviciul. Nu conține reguli.
- **Service**: regulile de business, de exemplu seria unică sau faptul că un echipament casat nu se mai poate edita. Metodele care modifică date rulează într-o tranzacție (`@Transactional`).
- **Repository**: interfețe Spring Data JPA, care generează singure interogările din numele metodei (`existsBySerialNumber`).
- **Entități și DTO-uri**: entitățile JPA corespund tabelelor și nu ies niciodată din backend. Controllerele primesc și întorc doar DTO-uri (de exemplu `EquipmentRequest` și `EquipmentDto`).

## Frontend

Aplicație React cu TypeScript, pornită cu Vite. Codul din `frontend/src` e împărțit așa:

| Folder | Ce conține |
|---|---|
| `api/` | instanța Axios (`client.ts`) și câte un fișier cu funcții pentru fiecare resursă: `equipment.ts`, `users.ts`, `assignments.ts`, `alerts.ts`, `auth.ts` |
| `auth/` | `AuthContext` cu utilizatorul logat și `ProtectedRoute`, care trimite la login dacă nu ești logat sau la dashboard dacă rolul nu are acces |
| `pages/` | câte o pagină pentru fiecare rută: dashboard, inventar, detalii și formular echipament, atribuiri, alerte, utilizatori, echipamentele mele, login |
| `components/` | componente refolosite: meniul (`Layout`), eticheta colorată pentru stare (`StatusBadge`), mesajul pentru liste goale (`EmptyState`), fereastra modală, cardurile din dashboard |
| `utils/` | formatarea datelor, etichetele în română pentru stări și tipuri, extragerea mesajului de eroare din răspuns |

Fiecare rol vede alt meniu și alt dashboard. Ascunderea paginilor pe rol e doar pentru ușurința folosirii, verificarea reală se va face în backend.

## Comunicarea dintre componente

- **Browser → backend:** toate apelurile trec prin instanța Axios din `api/client.ts`, cu adresa de bază `/api`. În dezvoltare, serverul Vite (portul 5173) trimite mai departe tot ce începe cu `/api` către Spring Boot (portul 8080), așa că browserul vorbește cu o singură adresă.
- **Formatul datelor:** JSON în ambele sensuri. Datele calendaristice circulă ca text `YYYY-MM-DD`, iar stările și tipurile ca valori enum în engleză (`AVAILABLE`, `LAPTOP`), pe care frontend-ul le traduce în română.
- **Token-ul:** Axios atașează automat token-ul salvat în `localStorage` în header-ul `Authorization: Bearer ...`. La un răspuns `401`, șterge sesiunea și trimite la login. Partea asta e pregătită pentru JWT.
- **Backend → baza de date:** Spring Data JPA cu Hibernate, prin driverul MySQL. Schema e creată și modificată doar de migrările Flyway.

## Exemplu de flux implementat: adăugarea unui echipament

```mermaid
sequenceDiagram
    actor IT as Responsabil IT
    participant FE as React
    participant BE as Spring Boot
    participant DB as MySQL

    IT->>FE: completează formularul și apasă „Salvează”
    FE->>BE: POST /api/equipment (JSON)
    alt câmpuri lipsă sau greșite
        BE-->>FE: 400 + fieldErrors
        FE-->>IT: mesajul apare sub fiecare câmp
    else seria există deja
        BE->>DB: caută seria
        BE-->>FE: 409 „Există deja un echipament cu seria ...”
    else totul e în regulă
        BE->>DB: INSERT în equipment, cu starea AVAILABLE
        BE-->>FE: 201 + echipamentul salvat
        FE-->>IT: deschide pagina de detalii a echipamentului
    end
```

Editarea (`PUT /api/equipment/{id}`) merge la fel, plus o verificare în plus: un echipament casat nu se mai poate modifica (409).

## Exemplu de flux planificat: confirmarea unei atribuiri

Vezi și [UC-1](use-cases.md#use-case-1-atribuirea-unui-echipament-și-confirmarea-primirii).

```mermaid
sequenceDiagram
    actor A as Angajat
    participant FE as React
    participant BE as Spring Boot
    participant DB as MySQL

    A->>FE: apasă „Confirm primirea”
    FE->>BE: POST /api/assignments/{id}/confirm (cu JWT)
    BE->>DB: citește atribuirea
    alt atribuirea e a altui angajat
        BE-->>FE: 403
    else atribuirea nu mai e „În așteptare”
        BE-->>FE: 409
    else totul e în regulă
        BE->>DB: atribuirea devine confirmată, echipamentul trece „În uz”, se scrie în istoric
        BE-->>FE: 200 OK
        FE-->>A: „Ai confirmat primirea echipamentului.”
    end
```

## Securitate

Ce urmărim în versiunea finală:

- parolele nu sunt salvate niciodată în text clar;
- fiecare endpoint are declarat rolul permis, iar un angajat poate confirma sau refuza doar atribuirile lui.

Ce avem acum în prototip:

- parolele se salvează ca hash BCrypt;
- datele de conectare la baza de date vin din fișierul `.env`, care nu e pus pe GitHub;
- CORS permite cereri doar de la frontend (`http://localhost:5173`).

Login-ul cu JWT și regulile pe roluri nu sunt încă implementate, iar momentan backend-ul acceptă toate cererile. Ca să putem testa ecranele fiecărui rol, frontend-ul are un login de test care caută utilizatorul după email.

## Tratarea erorilor

Orice eroare ajunge la frontend în același format:

```json
{
  "status": 409,
  "error": "Conflict",
  "message": "Există deja un echipament cu seria DL5440-0001."
}
```

Frontend-ul afișează direct câmpul `message`, care e scris în română.

La erorile de validare apare în plus `fieldErrors`, cu mesajul pentru fiecare câmp, ca formularul să-l poată afișa lângă câmpul greșit:

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Unele câmpuri nu sunt completate corect.",
  "fieldErrors": { "serialNumber": "Seria este obligatorie." }
}
```

Toate acestea le face un singur `@RestControllerAdvice` (`GlobalExceptionHandler`). Codurile folosite:

| Cod | Când |
|---|---|
| 400 | date invalide, JSON stricat, valoare greșită într-un filtru |
| 404 | echipamentul, utilizatorul, departamentul sau atribuirea nu există |
| 409 | serie sau email deja folosite, echipament casat care nu se mai poate edita |
| 500 | orice altă eroare neprevăzută; detaliile ajung doar în log, utilizatorul vede un mesaj general |

## Rulare locală

```mermaid
flowchart LR
    subgraph PC[Calculatorul dezvoltatorului]
        V[Browser]
        VITE[Vite<br/>:5173]
        SB[Spring Boot<br/>:8080]
        subgraph Docker
            M[MySQL<br/>:3306]
        end
    end
    V -- HTTP --> VITE -- "/api" --> SB --> M
```

Pașii de instalare și pornire sunt în [README](../README.md#instalare-și-rulare).