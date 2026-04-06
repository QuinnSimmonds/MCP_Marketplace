# MCP Marketplace

The MCP Marketplace is a web application designed to host **secure, reviewed, and well-documented MCPs** intended for use by **government agencies**.
Only MCPs that pass defined security and documentation criteria are approved and listed on the platform.

---

## High-Level Architecture

* **Backend**: FastAPI (Python)
* **Frontend**: React (Vite)
* **Database**: PostgreSQL 

---

## Repository Structure

```text
project-root/
├── backend/
│   ├── core/
│   ├── db/
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   ├── services/
│   ├── dependencies.py
│   ├── main.py
│   ├── requirements.txt
│   ├── .env
├── frontend/
│   ├── public/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── .nvmrc
├── resources/
└── README.md
```

---

## Prerequisites

Install the following before running the project:

* Python **3.12+**
* pip 
* Node.js **20+**
* npm (comes with node)
* Git

Verify:

```bash
python3 --version
pip --version
node --version
npm --version
git --version
```

---

## Backend Setup (FastAPI)

### Backend Dependencies

Installed via `pip` (defined in `backend/requirements.txt`):

* fastapi
* uvicorn
* python-dotenv
* psycopg2-binary
* sqlmodel

### Backend Installation

```bash
cd backend
python3 -m venv mcp_venv
source mcp_venv/bin/activate
pip install -r requirements.txt
```

### Running the Backend

From the backend:

Pull strand models into machine (only need to do this once)
```bash
cd backend
source mcp_venv/bin/activate
pip install -r requirements.txt
ollama pull llama3.1
ollama pull nomic-embed-text
```

```bash
cd backend
source mcp_venv/bin/activate
uvicorn main:app --reload

widnows: 
cd backend
mcp_venv\Scripts\activate
uvicorn main:app --reload
```

* API: [http://localhost:8000](http://localhost:8000)
* Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Frontend Setup (Vite + React)

### Frontend Dependencies

Managed via `package.json`:

* react
* react-dom
* react-router-dom
* vite

### Frontend Installation

```bash
cd frontend
npm install
```

### Running the Frontend

```bash
cd frontend
npm run dev
```

* Frontend: [http://localhost:5173](http://localhost:5173)

---

## Development Workflow

```text
Terminal 1:
- activate backend virtual environment
- run FastAPI server

Terminal 2:
- run Vite development server
```

---

## Project Status

* Initial project scaffolding complete
* Backend and frontend initialized
* Core architecture in place

---

## Development Team 

### Capstone Team

* Quinn Simmonds
* Lauren Bentley
* Gabriel Pines 
* Cody Franks


