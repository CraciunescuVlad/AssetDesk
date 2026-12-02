# Modelul de date și API-ul

[← Înapoi la README](../README.md)

## Diagrama entitate-relație

Diagrama corespunde tabelelor create de migrarea `V1__init_schema.sql`.

```mermaid
erDiagram
    DEPARTMENT ||--o{ USERS : "are"
    USERS ||--o{ ASSIGNMENT : "primește (employee)"
    USERS ||--o{ ASSIGNMENT : "atribuie (assigned_by)"
    EQUIPMENT ||--o{ ASSIGNMENT : "este atribuit prin"
    EQUIPMENT ||--o{ AUDIT_LOG : "are istoric"
    USERS ||--o{ AUDIT_LOG : "efectuează"

    DEPARTMENT {
        bigint id PK
        varchar name UK
    }
    USERS {
        bigint id PK
        varchar full_name
        varchar email UK
        varchar password_hash
        varchar role
        bigint department_id FK
        datetime created_at
    }
    EQUIPMENT {
        bigint id PK
        varchar type
        varchar brand
        varchar model
        varchar serial_number UK
        date purchase_date
        date warranty_end_date
        varchar status
        varchar notes
        datetime created_at
        datetime updated_at
    }
    ASSIGNMENT {
        bigint id PK
        bigint equipment_id FK
        bigint employee_id FK
        bigint assigned_by_id FK
        varchar status
        datetime assigned_at
        datetime confirmed_at
        datetime returned_at
        varchar return_condition
        varchar refusal_reason
        varchar notes
    }
    AUDIT_LOG {
        bigint id PK
        bigint equipment_id FK
        bigint user_id FK
        varchar action
        varchar old_status
        varchar new_status
        varchar details
        datetime created_at
    }
```

## Entități

### Department

Departamentele firmei. Sunt o listă fixă, încărcată din datele de probă: IT, Vânzări, Financiar, Resurse umane, Marketing.

| Câmp | Tip | Constrângeri |
|---|---|---|
| `id` | bigint | cheie primară |
| `name` | varchar(100) | obligatoriu, unic |

### User

Utilizatorii aplicației. Tabela se numește `users`, nu `user`, pentru că `USER` e cuvânt rezervat în MySQL.

| Câmp | Tip | Constrângeri |
|---|---|---|
| `id` | bigint | cheie primară |
| `full_name` | varchar(100) | obligatoriu |
| `email` | varchar(150) | obligatoriu, unic; folosit la login; se salvează cu litere mici |
| `password_hash` | varchar(100) | obligatoriu; hash BCrypt, niciodată parola în clar |
| `role` | varchar(20) | `EMPLOYEE`, `IT_STAFF` sau `MANAGER` |
| `department_id` | bigint | obligatoriu, cheie străină către `department` |
| `created_at` | datetime | setat automat la creare |

### Equipment

Un echipament fizic din registru.

| Câmp | Tip | Constrângeri |
|---|---|---|
| `id` | bigint | cheie primară |
| `type` | varchar(20) | `LAPTOP`, `DESKTOP`, `MONITOR`, `PHONE`, `PRINTER`, `OTHER` |
| `brand` | varchar(50) | obligatoriu |
| `model` | varchar(100) | obligatoriu |
| `serial_number` | varchar(100) | obligatoriu, **unic** |
| `purchase_date` | date | obligatoriu; nu poate fi în viitor |
| `warranty_end_date` | date | opțional; nu poate fi înainte de data achiziției |
| `status` | varchar(20) | `AVAILABLE`, `IN_USE`, `IN_SERVICE`, `RETIRED`; implicit `AVAILABLE` |
| `notes` | varchar(500) | opțional |
| `created_at`, `updated_at` | datetime | setate automat |

### Assignment

Atribuirea unui echipament către un angajat, de la creare până la returnare.

| Câmp | Tip | Constrângeri |
|---|---|---|
| `id` | bigint | cheie primară |
| `equipment_id` | bigint | cheie străină către `equipment` |
| `employee_id` | bigint | cheie străină către `users`; angajatul care primește |
| `assigned_by_id` | bigint | cheie străină către `users`; responsabilul IT care atribuie |
| `status` | varchar(20) | `PENDING`, `CONFIRMED`, `REFUSED`, `CANCELLED`, `RETURNED` |
| `assigned_at` | datetime | setat la creare |
| `confirmed_at` | datetime | setat la confirmare |
| `returned_at` | datetime | setat la returnare |
| `return_condition` | varchar(20) | `GOOD`, `WORN`, `DEFECTIVE`; obligatoriu la returnare |
| `refusal_reason` | varchar(500) | obligatoriu la refuz |
| `notes` | varchar(500) | opțional |

**Regulă:** un echipament are cel mult o atribuire cu statusul `PENDING` sau `CONFIRMED`. Regula va fi verificată în serviciu, înainte de a crea o atribuire nouă. În prototip, atribuirile se pot doar citi; crearea și celelalte acțiuni urmează.

### AuditLog

Istoricul operațiunilor pe echipamente. Se scrie în aceeași tranzacție cu operațiunea și **nu se modifică și nu se șterge niciodată**. Entitatea are adnotarea `@Immutable`, deci Hibernate nu trimite niciodată `UPDATE` pe această tabelă.

| Câmp | Tip | Constrângeri |
|---|---|---|
| `id` | bigint | cheie primară |
| `equipment_id` | bigint | cheie străină către `equipment` |
| `user_id` | bigint | cheie străină către `users`; cine a făcut operațiunea |
| `action` | varchar(30) | `CREATED`, `UPDATED`, `ASSIGNED`, `CONFIRMED`, `REFUSED`, `CANCELLED`, `RETURNED`, `SENT_TO_SERVICE`, `REPAIRED`, `RETIRED` |
| `old_status` | varchar(20) | starea echipamentului înainte; poate lipsi dacă starea nu se schimbă |
| `new_status` | varchar(20) | starea echipamentului după |
| `details` | varchar(500) | de exemplu angajatul, motivul refuzului sau al casării, starea fizică |
| `created_at` | datetime | setat automat la inserare |

Deocamdată tabela are doar intrările `CREATED` din datele de probă. Scrierea în istoric la adăugarea, editarea sau atribuirea unui echipament urmează.

### Incident (opțional)

O problemă tehnică raportată de angajat pentru un echipament pe care îl are în uz. E o funcționalitate opțională și **nu există încă în schemă**. Dacă o facem, intră printr-o migrare nouă.

| Câmp | Tip | Constrângeri |
|---|---|---|
| `id` | bigint | cheie primară |
| `equipment_id` | bigint | cheie străină către `equipment` |
| `reported_by_id` | bigint | cheie străină către `users` |
| `description` | varchar(1000) | obligatoriu |
| `status` | varchar(20) | `OPEN`, `RESOLVED` |
| `created_at` | datetime | setat la creare |

## Relații

| Relație | Tip | Explicație |
|---|---|---|
| Department → User | 1 : N | un departament are mai mulți utilizatori, iar un utilizator aparține unui singur departament |
| Equipment → Assignment | 1 : N | un echipament are mai multe atribuiri în timp, dar cel mult una activă |
| User → Assignment | 1 : N | un angajat poate avea mai multe atribuiri, inclusiv simultan |
| Equipment → AuditLog | 1 : N | fiecare operațiune pe echipament adaugă o intrare în istoric |
| User → AuditLog | 1 : N | fiecare intrare păstrează cine a făcut operațiunea |

## Mecanismul de persistență

**Baza de date.** Folosim MySQL 8, pornit dintr-un container Docker (`docker-compose.yml`). Datele stau într-un volum Docker (`mysql-data`), deci rămân salvate și după ce oprim sau repornim containerul. Numele bazei, utilizatorul și parola vin din fișierul `.env`.

**Crearea schemei cu Flyway.** Tabelele nu le creăm de mână și nu le lăsăm nici pe Hibernate să le genereze. La pornire, Flyway rulează scripturile SQL din `backend/src/main/resources/db/migration`, în ordine:

| Migrare | Ce face |
|---|---|
| `V1__init_schema.sql` | creează cele 5 tabele, cheile străine și constrângerile `UNIQUE` |
| `V2__seed_data.sql` | încarcă datele de probă: 5 departamente, 5 utilizatori, 10 echipamente, 3 atribuiri și istoricul inițial |

Flyway ține evidența migrărilor rulate în tabela `flyway_schema_history`, așa că fiecare rulează o singură dată. O migrare deja aplicată nu se mai editează. Orice schimbare de schemă se face cu un fișier nou (`V3__...`).

**Legătura dintre Java și tabele.** Folosim Spring Data JPA cu Hibernate:

- fiecare tabelă are o clasă entitate (`Equipment`, `User`, `Assignment` etc.), cu câmpurile mapate pe coloane;
- enum-urile se salvează ca text (`@Enumerated(EnumType.STRING)`), deci în baza de date scrie `AVAILABLE`, nu un număr. Așa se citesc ușor direct din MySQL și nu se strică dacă schimbăm ordinea valorilor;
- `created_at` și `updated_at` le completează Hibernate automat (`@CreationTimestamp`, `@UpdateTimestamp`);
- relațiile dintre tabele sunt mapate cu `@ManyToOne` (de exemplu `Assignment` are câte o referință la `Equipment` și la `User`);
- accesul la date se face prin repository-uri, interfețe care extind `JpaRepository`. Excepție face `AuditLogRepository`, care extinde doar `Repository`, ca să nu aibă deloc metode de ștergere. Majoritatea interogărilor sunt generate din numele metodei (`existsBySerialNumber`, `findByRoleOrderByFullNameAsc`). Singura scrisă de mână e căutarea din registru, care filtrează după stare, tip și text în serie, marcă sau model.

**`ddl-auto: validate`.** Hibernate nu modifică schema, doar verifică la pornire că entitățile se potrivesc cu tabelele create de Flyway. Dacă nu se potrivesc, aplicația nu pornește. Așa aflăm imediat dacă am uitat o migrare.

**Tranzacții.** Metodele din servicii care modifică date sunt marcate cu `@Transactional`. Dacă apare o eroare la mijlocul operației, nu se salvează nimic. Metodele care doar citesc folosesc `@Transactional(readOnly = true)`.

**Unicitatea seriei și a email-ului.** Sunt garantate de constrângerile `UNIQUE` din baza de date. Serviciul verifică înainte doar ca să întoarcă un mesaj clar (409), dar chiar dacă verificarea ar fi ocolită, MySQL refuză duplicatul.

## Endpoint-uri API

Toate endpoint-urile sunt sub `/api`, primesc și întorc JSON.

**Roluri:** E = `EMPLOYEE`, IT = `IT_STAFF`, M = `MANAGER`. Coloana „Rol” arată cine va avea acces după ce adăugăm login-ul cu JWT. Momentan backend-ul nu verifică rolurile.

### Implementate

| Metodă | Cale | Rol | Descriere |
|---|---|---|---|
| GET | `/api/equipment` | IT, M | lista echipamentelor; filtre `?status=`, `?type=`, `?search=` |
| GET | `/api/equipment/{id}` | IT, M | detaliile unui echipament, inclusiv atribuirea activă |
| POST | `/api/equipment` | IT | adaugă un echipament |
| PUT | `/api/equipment/{id}` | IT | editează un echipament |
| GET | `/api/users` | IT | lista utilizatorilor; `?role=EMPLOYEE` pentru alegerea angajatului la atribuire |
| GET | `/api/users/{id}` | IT | detaliile unui utilizator |
| POST | `/api/users` | IT | creează un cont |
| PUT | `/api/users/{id}` | IT | editează un cont; parola se schimbă doar dacă e completată |
| GET | `/api/departments` | E, IT, M | lista departamentelor |
| GET | `/api/assignments` | IT, M | lista atribuirilor; filtru `?status=PENDING` |
| GET | `/api/assignments/{id}` | IT, M | detaliile unei atribuiri |
| GET | `/api/alerts/warranty` | IT, M | echipamentele cu garanția care expiră în următoarele 30 de zile |
