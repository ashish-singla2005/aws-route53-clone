\# AWS Route 53 Clone



A web-based application inspired by Amazon Route 53, built to manage hosted zones and DNS records through an AWS-style dashboard.



\## Features



\- \*\*Dashboard:\*\* View hosted zone statistics and recent activity.

\- \*\*Hosted Zones:\*\* Create, view, search, and delete hosted zones.

\- \*\*DNS Records:\*\* Create, view, update, search, filter, and delete DNS records.

\- \*\*CSV Import:\*\* Import DNS records from CSV files.

\- \*\*CSV Export:\*\* Export DNS records into CSV files.

\- \*\*AWS-Style Interface:\*\* Responsive navigation and dashboard layout.

\- \*\*Additional Pages:\*\* Health Checks, Traffic Policies, DNS Security, and Settings.



\## Technologies Used



\### Frontend

\- Next.js

\- React

\- TypeScript

\- Tailwind CSS

\- Lucide React



\### Backend

\- Python

\- FastAPI

\- SQLAlchemy

\- SQLite

\- Pydantic



\## Project Structure



```text

route53-clone/

│

├── backend/

│   ├── routers/

│   ├── database.py

│   ├── main.py

│   ├── models.py

│   ├── schemas.py

│   └── requirements.txt

│

├── frontend/

│   ├── app/

│   ├── public/

│   ├── package.json

│   └── README.md

│

└── .gitignore

```



\## Installation and Setup



\### 1. Clone the Repository



```bash

git clone https://github.com/ashish-singla2005/aws-route53-clone.git

cd aws-route53-clone

```



\### 2. Setup Backend



```bash

cd backend

python -m venv venv

```



Activate the virtual environment on Windows:



```bash

venv\\Scripts\\activate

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



\### 3. Setup Frontend



Open a second terminal:



```bash

cd frontend

npm install

npm run dev

```



Frontend URL: http://localhost:3000



\## Database



The application uses SQLite with SQLAlchemy ORM. Database tables are created automatically when the backend starts.



\## Future Improvements



\- User authentication and authorization

\- Persistent application settings

\- Health check management

\- Traffic policy management

\- DNS security features

\- Cloud deployment



\## Author



\*\*Ashish Singla\*\*



GitHub: https://github.com/ashish-singla2005



\---



\*This project is an educational implementation inspired by AWS Route 53. It is not an official Amazon Web Services product.\*

