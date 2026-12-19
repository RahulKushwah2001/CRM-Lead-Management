# CRM Lead Management System

A small CRM for tracking customer leads: add leads, set their status, assign them to employees, search and filter, and see totals on a dashboard.

| Layer    | Technology                                   |
| -------- | -------------------------------------------- |
| Frontend | React 18 (Vite), Bootstrap 5                 |
| Backend  | Python 3.11+, FastAPI, Pydantic v2           |
| Database | MongoDB (PyMongo native async driver)        |

## Features

1. **Add leads** with name, phone number, email and source (Website, Referral, Social media, Cold call, Walk-in, Event, Other). Input is validated in the browser and again on the server. A duplicate email is rejected.
2. **Lead status**: New, Follow-up, Interested, Converted. Change it from the form or straight from the status dropdown on each row.
3. **Assign leads to employees**. Manage employees under **Team**. Removing an employee unassigns their leads.
4. **Search and filter**: search by name, phone or email; filter by status, source or employee (including Unassigned); sort by newest, oldest or name.
5. **Dashboard**: total leads, converted leads, conversion rate, unassigned leads, plus breakdowns by status, employee and source.

## Run it locally

You need Python 3.11+, Node 18+ and a MongoDB server. The quickest MongoDB is Docker:

```bash
docker compose up -d        # starts MongoDB on localhost:27017
```

**Backend**

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # optional, defaults work with the Docker MongoDB
python seed.py              # optional: demo employees and leads
uvicorn app.main:app --reload
```

The API runs on http://localhost:8000. Interactive docs are at http://localhost:8000/docs.

**Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. In development, Vite forwards `/api` requests to the backend, so no CORS setup is needed.

## API

| Method | Path                     | Purpose                                             |
| ------ | ------------------------ | --------------------------------------------------- |
| POST   | `/api/leads`             | Create a lead                                       |
| GET    | `/api/leads`             | List leads. Query: `search`, `status`, `source`, `assigned_to` (employee id or `unassigned`), `sort` (`newest`, `oldest`, `name`) |
| GET    | `/api/leads/{id}`        | Get one lead                                        |
| PATCH  | `/api/leads/{id}`        | Update any fields (send `assigned_to: null` to unassign) |
| DELETE | `/api/leads/{id}`        | Delete a lead                                       |
| GET    | `/api/employees`         | List employees with their lead counts               |
| POST   | `/api/employees`         | Add an employee                                     |
| DELETE | `/api/employees/{id}`    | Remove an employee and unassign their leads         |
| GET    | `/api/dashboard`         | Totals and breakdowns                               |
| GET    | `/api/health`            | Health check                                        |

Errors use standard HTTP codes: 404 not found, 409 duplicate email or employee name, 422 validation failure.

## Project structure

```
backend/
  app/
    main.py            FastAPI app, CORS, routers
    database.py        MongoDB connection and indexes
    models.py          Pydantic schemas and validation
    routes/            leads.py, employees.py, dashboard.py
  seed.py              demo data
frontend/
  src/
    App.jsx            state, data loading, wiring
    api.js             fetch wrapper for the backend
    components/        Dashboard, Filters, LeadTable, LeadFormModal, TeamModal
docker-compose.yml     MongoDB for local development
```

## Design notes

- **Collections**: `leads` (name, phone, email, source, status, `assigned_to` employee id or null, `created_at`) and `employees` (name). Leads reference employees by id; the API adds the employee's name to each lead when it responds.
- **Filtering happens in MongoDB**, not in the browser, so it keeps working as the lead list grows. Search text is regex-escaped before it is used in a query.
- **Dashboard numbers come from MongoDB aggregation** (`$group`), so the frontend only renders them.
- **Validation lives in Pydantic**: enums for status and source, `EmailStr`, a phone check (7 to 15 digits), and trimmed names.

## Possible next steps

User login with roles, follow-up dates and reminders, notes on each lead, CSV import and export, pagination for large lists, and automated API tests.
