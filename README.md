# AWS Route 53 Clone

A full-stack web application inspired by **Amazon Route 53**, built using Next.js, TypeScript, FastAPI, SQLAlchemy, and SQLite.

The project provides a dashboard to manage hosted zones and DNS records with an AWS-inspired interface. It includes authentication, CRUD operations, search, filtering, pagination, CSV import/export, JSON export, BIND import, and dark mode.

---

## Live Demo

- **Frontend:** https://aws-route53-clone-brown.vercel.app
- **Backend API:** https://aws-route53-clone-15a2.onrender.com
- **API Documentation:** https://aws-route53-clone-15a2.onrender.com/docs
- **GitHub Repository:** https://github.com/ashish-singla2005/aws-route53-clone

### Demo Credentials

| Username | Password |
|---|---|
| admin | admin123 |
| user | user123 |

You can also create a new account using the registration page.

---

## Features

### 1. Authentication
- User registration.
- User login and logout.
- JWT-based authentication.
- Password hashing.
- Protected application pages.
- Session persistence using browser local storage.
- Demo user accounts.

### 2. Dashboard
- AWS-inspired dashboard interface.
- Overview of hosted zones and DNS management.
- Navigation between application sections.

### 3. Hosted Zone Management
- Create hosted zones.
- View hosted zones.
- Edit hosted zone details.
- Delete hosted zones.
- Search and filter hosted zones.
- Pagination support.

### 4. DNS Record Management
- Create DNS records.
- View DNS records.
- Edit DNS records.
- Delete DNS records.
- Search and filter records.
- Bulk delete operations.
- Pagination support.

### 5. Supported DNS Record Types

The application supports:

- A
- AAAA
- CNAME
- TXT
- MX
- NS
- PTR
- SRV
- CAA

### 6. Import and Export
- CSV import for DNS records.
- CSV export.
- JSON export.
- BIND zone file import.

### 7. User Interface
- AWS-inspired user interface.
- Dark mode.
- Responsive layout.
- Loading states and notifications.
- Search and filtering.
- Pagination.
- Keyboard shortcuts.

### 8. Additional Sections
The application also includes interface sections for:

- Traffic Policies
- Health Checks
- DNS Security
- Settings

Some of these sections are currently UI placeholders for future development.

---

## Technology Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Lucide React

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- Python-JOSE
- Passlib

### Database
- SQLite

### Deployment
- Vercel – Frontend hosting
- Render – Backend hosting
- GitHub – Source code management

---

## Project Architecture

The application follows a frontend-backend architecture.

1. The user interacts with the Next.js frontend.
2. The frontend sends HTTP requests to the FastAPI backend.
3. FastAPI processes requests and handles authentication.
4. SQLAlchemy communicates with the SQLite database.
5. The backend returns JSON responses to the frontend.
6. The frontend displays the updated information.

### Architecture Diagram

```text
                 USER
                   |
                   v
          NEXT.JS FRONTEND
           (React + TypeScript)
                   |
              HTTP / REST
                   |
                   v
            FASTAPI BACKEND
                   |
          +--------+--------+
          |                 |
          v                 v
     JWT AUTH          SQLALCHEMY ORM
                            |
                            v
                       SQLITE DB
```

---

## Database Schema

The project uses SQLite with SQLAlchemy ORM. Database tables are created automatically when the backend starts.

### 1. Users Table (`users`)

| Column | Type | Description |
|---|---|---|
| id | Integer | Primary key |
| username | String | Unique username |
| email | String | Unique email |
| full_name | String | User's full name |
| hashed_password | String | Hashed password |
| is_active | Integer | Account status |
| created_at | DateTime | Account creation time |

### 2. Hosted Zones Table (`hosted_zones`)

| Column | Type | Description |
|---|---|---|
| id | Integer | Primary key |
| name | String | Unique hosted zone name |
| description | Text | Optional description |
| zone_type | String | Zone type |
| created_at | DateTime | Creation time |

### 3. DNS Records Table (`dns_records`)

| Column | Type | Description |
|---|---|---|
| id | Integer | Primary key |
| hosted_zone_id | Integer | Foreign key referencing hosted_zones.id |
| name | String | DNS record name |
| record_type | String | DNS record type |
| ttl | Integer | Time to live (default: 300) |
| value | Text | DNS record value |
| created_at | DateTime | Creation time |

### Database Relationships

- One hosted zone can contain multiple DNS records.
- Each DNS record belongs to one hosted zone.
- Deleting a hosted zone also deletes its associated DNS records through cascade deletion.

---

## API Overview

The backend provides REST APIs using FastAPI.

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate and receive JWT |
| GET | `/auth/me` | Get current authenticated user |

### Hosted Zone APIs

The hosted zone API provides operations for:

- Creating hosted zones.
- Retrieving hosted zones.
- Updating hosted zones.
- Deleting hosted zones.
- Searching and listing hosted zones.

### DNS Record APIs

The DNS record API provides operations for:

- Creating DNS records.
- Retrieving DNS records.
- Updating DNS records.
- Deleting DNS records.
- Bulk deletion.
- CSV import and export.
- JSON export.
- BIND file import.

For complete endpoint paths, request parameters, and response schemas, visit the interactive API documentation:

https://aws-route53-clone-15a2.onrender.com/docs

---

## Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

Install the following:

- Node.js and npm
- Python 3.10 or later
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ashish-singla2005/aws-route53-clone.git
```

```bash
cd aws-route53-clone
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn main:app --reload
```

Backend will run at:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend will run at:

```text
http://localhost:3000
```

Open the application in your browser.

---

## Environment Variables

### Frontend

| Variable | Description |
|---|---|
| NEXT_PUBLIC_API_URL | Backend API base URL |

### Backend

| Variable | Description |
|---|---|
| SECRET_KEY | Secret key used for JWT authentication |
| FRONTEND_URL | Frontend origin allowed by CORS |
| DATABASE_URL | Database connection URL |

For local development, the backend uses SQLite by default:

```env
DATABASE_URL=sqlite:///./route53.db
```

Set your own secure `SECRET_KEY` in the backend environment. Do not commit secret keys or production credentials to GitHub.

---

## Deployment

The project is deployed using Vercel and Render.

### Frontend Deployment – Vercel

- Connected to the GitHub repository.
- Root directory: `frontend`.
- Build command: `npm run build`.
- Environment variable: `NEXT_PUBLIC_API_URL`.

### Backend Deployment – Render

- Connected to the GitHub repository.
- Root directory: `backend`.
- Build command: `pip install -r requirements.txt`.
- Start command:

```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```

- Environment variables include `SECRET_KEY` and `FRONTEND_URL`.

### Database Deployment Note

The application uses SQLite as required by the project.

The current backend is hosted on Render's free service. Its local filesystem is ephemeral, so SQLite data may be lost after service restarts, redeployments, or instance replacement. Persistent database storage requires an appropriate persistent storage solution.

---

## Keyboard Shortcuts

The application includes keyboard shortcuts to make navigation and common actions easier. Refer to the application's interface for the available shortcuts.

---

## Future Improvements

Possible future enhancements include:

- Role-based access control.
- Advanced user permissions.
- Password reset functionality.
- Real AWS Route 53 API integration.
- DNS health monitoring.
- Traffic routing policies.
- Advanced DNS analytics.
- Persistent production database storage.
- Automated testing and CI/CD.

---

## Learning Outcomes

This project demonstrates practical experience with:

- Full-stack web development.
- React and Next.js.
- TypeScript.
- REST API development using FastAPI.
- JWT authentication.
- SQLAlchemy ORM.
- Relational database design.
- CRUD operations.
- CSV and JSON data handling.
- Frontend-backend integration.
- Git and GitHub.
- Cloud deployment using Vercel and Render.

---

## Author

**Ashish Singla**

GitHub: https://github.com/ashish-singla2005

---

## License

This project was developed for educational and academic purposes.