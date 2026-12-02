# IT Asset Management

Aplicație web pentru evidența echipamentelor IT într-o firmă de dimensiuni mici: registru cu seriile dispozitivelor, atribuire cu confirmare digitală din partea angajatului, returnare cu verificarea stării fizice, stări controlate, istoric complet și alerte de garanție.

## Documentație

| Document | Conținut |
|---|---|
| [Cerințe](docs/requirements.md) | cerințele funcționale și nefuncționale, prioritizate |
| [Scenarii de utilizare](docs/use-cases.md) | cazurile de utilizare principale|
| [Wireframe-uri](docs/wireframes-2.md) | ecranele principale și fluxurile de navigare |
| [Arhitectură](docs/architecture.md) | componentele aplicației și comunicarea dintre ele |
| [Modelul de date](docs/data-model.md) | entitățile, relațiile și cum se salvează datele |
| [Testare](docs/testing.md) | scenariile de test, datele de probă, rezultatele și limitările |
| [Plan de implementare](docs/implementation-plan.md) | tehnologii, versionare, etape și responsabilități |

## Problema

Într-o firmă cu un număr de angajați redus, evidența echipamentelor IT o ține de obicei o singură persoană, responsabilul IT, care se ocupă în paralel și de suport tehnic, achiziții etc.. Echipamentele circulă între angajați, birou și acasă, iar evidența se ține de cele mai multe ori în Excel. Astfel, nimeni nu poate spune sigur ce echipament există, la cine se află, în ce stare e și ce s-a întâmplat cu el.

Consecințele:
- echipamente pierdute sau nereturnate la plecarea angajaților
- reparații plătite pentru că garanția a expirat neobservată
- dispute, certuri
- trasabilitate inexistentă

Excel-ul nu impune nicio regulă, iar aplicațiile mari de gestiune a activelor IT sunt prea complexe pentru o firmă mică. Aplicația noastră stă la mijloc: *reguli stricte, fără configurare grea.

## Obiective

1. **O serie nu poate exista de două ori** în registru
2. **Un echipament nu ajunge „în uz” până când angajatul nu confirmă primirea** din contul lui
3. **Orice modificare rămâne în istoric**
4. Trasabilitate

## Rolurile utilizatorilor

| Rol | Ce face în aplicație |
|---|---|
| **Responsabil IT** (utilizatorul principal) | gestionează echipamentele și conturile, face atribuiri și returnări |
| **Angajat** | vede echipamentele pe care le are în grijă, confirmă sau refuză primirea unui echipament |
| **Manager** | vede inventarul, istoricul și alertele, fără să facă operațiuni |

## Echipa

| Membru | Rol | Responsabilități principale |
|---|---|---|
| **Flavius-Andrei Neamu** | Backend | baza de date, regulile de business |
| **Vlad Crăciunescu** | Frontend | interfața: paginile, navigarea, UI/UX |
| **Raul-Daniel Macovei** | Fullstack | configurarea proiectului, autentificarea și funcționalitățile opționale |



## Funcționalități principale

- autentificare cu trei roluri: angajat, responsabil IT, manager
- registru de echipamente (căutare și filtre)
- atribuirea unui echipament către un angajat, cu confirmare sau refuz din contul angajatului
- returnarea echipamentului 
- alerte pentru garanțiile care expiră în următoarele 30 de zile;
- dashboard custom in functie de rol


## Tehnologii

| Zonă | Tehnologie |
|---|---|
| Backend | Java + Spring Boot |
| Persistență | Spring Data JPA|
| Frontend | React, Typescript|
| Versionare | Git, GitHub |


## Instalare și rulare

### Ce trebuie instalat înainte

- **Java 21** 
- **Node.js 22** 
- **Docker Desktop**, pentru baza de date MySQL

### 1. Clonarea proiectului

```bash
git clone https://github.com/CraciunescuVlad/AssetDesk.git
cd AssetDesk
```

### 2. Fișierul `.env`

Datele de conectare la baza de date nu stau în cod, ci într-un fișier `.env` în rădăcina proiectului

```bash
cp .env.example .env
```

Pe Windows: `copy .env.example .env`. Puteți schimba parolele din el dacă vreți, important e ca fișierul să existe. `.env` e în `.gitignore`, deci nu ajunge pe GitHub.

### 3. Pornirea bazei de date

```bash
docker compose up -d
```

Se pornește un container MySQL 8 pe portul 3306. Prima pornire durează puțin, până se descarcă imaginea. Datele rămân salvate într-un volum Docker, deci nu se pierd când opriți containerul.

### 4. Pornirea backend-ului

```bash
cd backend
./mvnw spring-boot:run
```

Pe Windows: `mvnw.cmd spring-boot:run`. La prima pornire, Flyway creează singur tabelele și încarcă datele de probă, deci nu trebuie rulat niciun script SQL de mână. Backend-ul pornește pe http://localhost:8080.

### 5. Pornirea frontend-ului

Într-un terminal nou:

```bash
cd frontend
npm install
npm run dev
```

Aplicația se deschide la http://localhost:5173. Cererile spre `/api` sunt trimise automat de Vite către backend, deci nu trebuie configurat nimic în plus.

### Varianta scurtă (macOS / Linux)

Dacă aveți deja `.env`-ul creat, din rădăcina proiectului:

```bash
npm install
npm run dev
```

Comanda pornește baza de date, backend-ul și frontend-ul dintr-o dată, în același terminal.

### Conturi de test

Toate conturile au parola `parola123`. Pe pagina de login sunt și butoane care completează singure datele.

| Rol | Email |
|---|---|
| Responsabil IT | it@assetdesk.ro |
| Manager | manager@assetdesk.ro |
| Angajat | angajat@assetdesk.ro |
