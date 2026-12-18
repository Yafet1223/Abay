# Abay Insurance CRM

Abay Insurance CRM is a web application for managing insurance operations. It includes a React and TypeScript frontend and a FastAPI backend.

## Features

- Dashboard for an overview of CRM activity
- Customer and employee management
- Insurance product and package management
- Policy, payment, and claim tracking
- REST API with health checks and database connectivity check

## Tech stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Python, FastAPI, SQLAlchemy, Alembic
- Database: configured through the backend environment settings

## Requirements

- Node.js and npm
- Python 3.10 or newer
- A database supported by the backend configuration

## Run locally

Start the backend and frontend in separate terminals.

### 1. Configure and start the backend

```powershell
cd Stack/Backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create a `.env` file in `Stack/Backend` with the database and application settings required by `app/core/config.py`. Do not commit credentials or production secrets.

Run database migrations, if needed:

```powershell
alembic upgrade head
```

Start the API:

```powershell
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URLs:

- API root: <http://127.0.0.1:8000/>
- Interactive API docs: <http://127.0.0.1:8000/docs>
- Health check: <http://127.0.0.1:8000/health>
- Database health check: <http://127.0.0.1:8000/health/db>

### 2. Start the frontend

In another terminal:

```powershell
cd Stack/Frontend
npm install
npm run dev
```

Open the app at **<http://localhost:5173>**. Vite proxies `/api` requests to the backend at `http://127.0.0.1:8000`.

To create and preview a production build:

```powershell
npm run build
npm run preview
```

## Configuration

The frontend accepts `VITE_API_URL` to override its API base URL. By default, it uses `/api` and the Vite development proxy. Set the backend database and application values in `Stack/Backend/.env` according to `Stack/Backend/app/core/config.py`.

## Project layout

```text
Stack/
  Backend/   FastAPI application, migrations, and database configuration
  Database/  Database-related project files
  Frontend/  React and TypeScript web application
```
