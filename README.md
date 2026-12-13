# AWS Route 53 Clone

A web-based application inspired by Amazon Route 53, built to manage hosted zones and DNS records through an AWS-style dashboard.

## Features

### Core Features
- **Dashboard**: View hosted zone statistics and recent activity.
- **Hosted Zones**: Create, view, edit, search, and delete hosted zones with pagination.
- **DNS Records**: Create, view, update, search, filter, and delete DNS records with pagination.
- **Bulk Operations**: Select multiple records and delete them in bulk.
- **CSV Import**: Import DNS records from CSV files with validation.
- **CSV Export**: Export DNS records into CSV files.
- **JSON Export**: Export DNS records into JSON format.
- **BIND Zone Import**: Import DNS records from BIND zone files.
- **AWS-Style Interface**: Responsive navigation and dashboard layout with dark mode support.
- **Additional Pages**: Health Checks, Traffic Policies, DNS Security, and Settings.

### Authentication & Security
- **User Authentication**: JWT-based authentication with mock users (admin/admin123, user/user123).
- **Protected Routes**: Automatic redirect to login for unauthenticated users.
- **Session Persistence**: Login state persists across browser sessions via localStorage.

### User Experience
- **Dark Mode**: Toggle between light and dark themes (Ctrl+D), persisted in localStorage.
- **Keyboard Shortcuts**: Comprehensive keyboard navigation (Shift+? to show help).
- **Responsive Design**: Works on desktop and mobile devices.
- **Loading States**: Visual feedback during API operations.

### DNS Record Types Supported
- A, AAAA, CNAME, TXT, MX, NS, PTR, SRV, CAA (all 9 types)

## Technologies Used

### Frontend
- Next.js 16.5.1
- React 19.3.1
- TypeScript
- Tailwind CSS 4.3.3
- Lucide React

### Backend
- Python 3.11+
- FastAPI
- SQLAlchemy ORM
- SQLite
- Pydantic
- python-jose (JWT)
- passlib (bcrypt)

## Project Structure

```text
route53-clone/
│
├── backend/
│   ├── routers/
│   │   ├── auth.py           # Authentication endpoints
│   │   ├── dns_records.py    # DNS record CRUD + bulk/import/export
│   │   └── hosted_zones.py   # Hosted zone CRUD + pagination
│   ├── auth.py               # JWT token management
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   │   ├── auth/context.tsx  # Auth provider with localStorage
│   │   ├── components/
│   │   │   └── AwsLayout.tsx # Layout with dark mode + shortcuts
│   │   ├── login/            # Login page
│   │   ├── dashboard/        # Dashboard page
│   │   ├── hosted-zones/     # Hosted zones + DNS records
│   │   ├── health-checks/    # Health checks page
│   │   ├── traffic-policies/ # Traffic policies page
│   │   ├── dns-security/     # DNS security page
│   │   └── settings/         # Settings page
│   ├── public/
│   ├── package.json
│   └── README.md
│
└── .gitignore
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/ashish-singla2005/aws-route53-clone.git
cd aws-route53-clone
```

### 2. Setup Backend

```bash
cd backend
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

Start the backend:

```bash
uvicorn main:app --reload
```

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 3. Setup Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:3000

## Default Login Credentials

| Username | Password | Role |
|----------|----------|------|
| admin    | admin123 | Administrator |
| user     | user123  | Standard User |

## Keyboard Shortcuts

Press `Shift+?` anywhere in the app to see all shortcuts.

### Global
- `Ctrl+K` - Focus search
- `Ctrl+Shift+N` - Create new (zone/record)
- `Ctrl+D` - Toggle dark mode
- `Esc` - Close modals/menus

### Navigation (press `G` then key)
- `G` then `D` - Go to Dashboard
- `G` then `Z` - Go to Hosted Zones
- `G` then `H` - Go to Health Checks
- `G` then `T` - Go to Traffic Policies
- `G` then `S` - Go to Settings
- `G` then `K` - Go to DNS Security

## API Endpoints

### Authentication
- `POST /auth/login` - Login with username/password
- `GET /auth/me` - Get current user info

### Hosted Zones
- `GET /hosted-zones/` - List zones (with search, pagination)
- `POST /hosted-zones/` - Create zone
- `GET /hosted-zones/{id}` - Get zone details
- `PUT /hosted-zones/{id}` - Update zone
- `DELETE /hosted-zones/{id}` - Delete zone

### DNS Records
- `GET /hosted-zones/{zone_id}/records/` - List records (with search, filter, pagination)
- `POST /hosted-zones/{zone_id}/records/` - Create record
- `PUT /hosted-zones/{zone_id}/records/{id}` - Update record
- `DELETE /hosted-zones/{zone_id}/records/{id}` - Delete record
- `POST /hosted-zones/{zone_id}/records/bulk-delete` - Bulk delete records
- `GET /hosted-zones/{zone_id}/records/export/csv` - Export to CSV
- `GET /hosted-zones/{zone_id}/records/export/json` - Export to JSON
- `POST /hosted-zones/{zone_id}/records/import/csv` - Import from CSV
- `POST /hosted-zones/{zone_id}/records/import/bind` - Import from BIND zone file

## Database

The application uses SQLite with SQLAlchemy ORM. Database tables are created automatically when the backend starts.

## Future Improvements

- Real user management (registration, roles, permissions)
- Health check management
- Traffic policy management
- DNS security features (DNSSEC, etc.)
- Cloud deployment (Docker, Kubernetes, AWS/GCP/Azure)
- Automated testing (unit, integration, E2E)
- Rate limiting and API throttling
- Audit logging

## Author

**Ashish Singla**

GitHub: https://github.com/ashish-singla2005

---

*This project is an educational implementation inspired by AWS Route 53. It is not an official Amazon Web Services product.*