# AssetDesk — frontend

React + TypeScript + Vite + React Router + Axios.

```
npm install
npm run dev      # http://localhost:5173
npm run build    # verifică tipurile (tsc) și face build-ul
npm run typecheck
npm run lint
```

Cererile către `/api` sunt trimise de Vite către backend (`http://localhost:${SERVER_PORT}`, implicit 8080). Portul se citește din `.env`-ul din rădăcina proiectului, la fel ca la backend.

## Structură

```
src/
├── api/          instanța Axios + funcții per resursă
├── auth/         contextul cu utilizatorul logat, rute protejate pe rol
├── components/   componente reutilizabile (layout, badge-uri, modal)
├── pages/        un ecran per rută
└── utils/        etichete în română, formatare date, mesaje de eroare
```
