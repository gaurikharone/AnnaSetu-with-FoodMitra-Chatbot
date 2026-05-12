# AnnaSetu

AnnaSetu is a smart platform that bridges the gap between food surplus and hunger by connecting donors and NGOs, enhanced with a chatbot FoodMitra for seamless user support.

## Structure

| Folder | Stack |
|--------|--------|
| `annasetu-frontend` | React (Vite), HTML/CSS/JS, React Router |
| `annasetu-backend` | Java 11, Servlets, JSP, JDBC, MySQL |
| `database` | `schema.sql` |

## Prerequisites

- **Node.js** (for the frontend)
- **JDK 11+** and **Maven** (for the backend)
- **MySQL 8** with a database created from `database/schema.sql`

## Database

1. Run `database/schema.sql` in MySQL (creates `annasetu` and seed admin).
2. Default admin: **admin@annasetu.com** / **admin123** (change after first login).
3. Copy `annasetu-backend/db.properties.example` to `annasetu-backend/src/main/resources/db.properties` and set `jdbc.user` / `jdbc.password`.

## Backend (port 8080, context `/annasetu`)

```bash
cd annasetu-backend
mvn clean package
mvn jetty:run
```

- REST JSON under `/annasetu/api/*`
- JSP examples: `http://localhost:8080/annasetu/login.jsp`, `register.jsp`

## Frontend (port 5173)

```bash
cd annasetu-frontend
npm install
npm run dev
```

Vite proxies `/annasetu` to `http://localhost:8080`, so API calls use the same origin during development (`credentials: 'include'` for session cookies).

## Production option

Build the frontend (`npm run build`) and copy the `dist` folder into the servlet app (for example `annasetu-backend/src/main/webapp/app/`) so the UI and API share one origin and session cookies.

## Modules implemented

- Authentication (register, login, logout, session, role-based routes)
- Donor dashboard (listings, requests, deliveries, bulk JSON upload, safety checklist, image upload)
- NGO dashboard (filters, request food, tracking)
- Admin (users, food, requests, stats, daily report)
- FoodMitra chatbot (floating widget, rule-based replies)
- Notifications (DB-backed alerts on key events)
