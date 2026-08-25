# Intelligent Support Center

AI-powered customer support ticket classification, priority detection, explanation, and automatic team routing.

## Overview

Intelligent Support Center is a full-stack support operations platform that automates the first stage of customer-service ticket handling.

Instead of manually reviewing every incoming ticket, the system analyzes the customer's subject and description, determines the appropriate category and priority, explains the decision, and automatically routes the ticket to the relevant support team.

The platform also provides a dashboard for monitoring ticket volume, priority distribution, team workload, and ticket status.

## Key Features

- AI-assisted ticket classification
- Automatic priority detection
- Explainable classification decisions
- Automatic support-team routing
- Ticket lifecycle management
- Open → In Progress → Resolved workflow
- Ticket search
- Status filtering
- Priority filtering
- Category filtering
- Assigned-team filtering
- Ticket dashboard
- Category distribution
- Team workload analytics
- Detailed ticket view
- REST API
- Interactive FastAPI documentation
- React-based operational dashboard

## System Workflow

```text
Customer Ticket
       |
       v
Ticket Creation API
       |
       v
Ticket Classification
       |
       +------------------+
       |                  |
       v                  v
   Category            Priority
       |                  |
       +---------+--------+
                 |
                 v
        Explanation Engine
                 |
                 v
        Team Routing Logic
                 |
                 v
             Database
                 |
                 v
        Support Dashboard
                 |
                 v
       Agent Status Updates
                 |
                 v
              Resolved
```

## Architecture

```text
+--------------------------+
|      React Frontend      |
|                          |
| Dashboard                |
| Ticket Queue             |
| Search / Filters         |
| Ticket Details           |
| AI Analysis              |
+------------+-------------+
             |
             | REST API
             v
+--------------------------+
|       FastAPI Backend    |
|                          |
| Ticket Routes            |
| Classification Service   |
| Routing Service          |
| Status Management        |
+------------+-------------+
             |
             v
+--------------------------+
|       SQLAlchemy ORM     |
+------------+-------------+
             |
             v
+--------------------------+
|        SQLite DB         |
+--------------------------+
```

## Technology Stack

### Frontend

- React
- Vite
- JavaScript
- CSS

### Backend

- Python
- FastAPI
- Pydantic
- SQLAlchemy
- Uvicorn

### Database

- SQLite

### Testing

- Pytest

## AI / Intelligence Layer

The classification layer analyzes the ticket subject and description to determine:

### Category

The system can classify tickets into categories such as:

- PAYMENT
- ACCOUNT
- TECHNICAL
- DELIVERY
- GENERAL

### Priority

The system determines the appropriate priority, such as:

- HIGH
- NORMAL

### Explainability

The system also generates and stores explanations for the classification and priority decisions.

For example:

```text
Category:
PAYMENT

Why this category?
Payment-related language was detected in the ticket.

Priority:
HIGH

Why this priority?
Urgent or high-impact language was detected, so the
ticket was marked HIGH.
```

This makes the automated decision easier for support agents to understand and review.

## Automatic Team Routing

After classification, the system automatically assigns the ticket to the appropriate support team.

Example:

```text
PAYMENT
   |
   v
Billing Team


ACCOUNT
   |
   v
Account Support


TECHNICAL
   |
   v
Technical Support


DELIVERY
   |
   v
Logistics Team
```

This reduces manual triage and helps route incoming tickets to the appropriate team.

## Ticket Lifecycle

Tickets follow a simple operational workflow:

```text
OPEN
  |
  v
IN_PROGRESS
  |
  v
RESOLVED
```

Support agents can update the ticket status directly from the ticket details panel.

The system also prevents invalid status values through backend validation.

## Dashboard

The operational dashboard provides visibility into:

- Total tickets
- Open tickets
- High-priority tickets
- Resolved tickets
- Ticket category distribution
- Team workload
- Current ticket queue

The ticket queue supports:

- Ticket search
- Status filtering
- Priority filtering
- Category filtering
- Assigned-team filtering

Selecting a ticket displays its complete operational information, including its AI-generated classification reasoning.

## API

The backend exposes REST APIs through FastAPI.

### Create Ticket

```http
POST /tickets/
```

Creates a new ticket and automatically performs:

1. Ticket classification
2. Priority detection
3. Explanation generation
4. Support-team assignment
5. Database persistence

Example request:

```json
{
  "customer_name": "Test User",
  "customer_email": "test@example.com",
  "subject": "Urgent payment problem",
  "description": "My card was charged twice and I need an immediate refund."
}
```

Example automated result:

```text
Category: PAYMENT
Priority: HIGH
Assigned Team: Billing Team
Status: OPEN
```

### Get Tickets

```http
GET /tickets/
```

Returns tickets from the database.

Optional filters include:

```text
?status=OPEN
?priority=HIGH
?category=PAYMENT
?assigned_team=Billing%20Team
```

Filters can be combined.

Example:

```text
GET /tickets/?status=OPEN&priority=HIGH
```

### Get Single Ticket

```http
GET /tickets/{ticket_id}
```

Returns the complete details of a specific ticket.

### Update Ticket Status

```http
PATCH /tickets/{ticket_id}/status
```

Example:

```json
{
  "status": "IN_PROGRESS"
}
```

Supported statuses:

```text
OPEN
IN_PROGRESS
RESOLVED
```

## Example End-to-End Flow

A customer submits:

```text
Subject:
Urgent payment problem

Description:
My card was charged twice and I need an immediate refund.
```

The system processes the request:

```text
Customer Request
       |
       v
Classification
       |
       +------------------+
       |                  |
       v                  v
   PAYMENT              HIGH
       |                  |
       +---------+--------+
                 |
                 v
          Billing Team
                 |
                 v
               OPEN
```

The support agent can then move the ticket through:

```text
OPEN
  |
  v
IN_PROGRESS
  |
  v
RESOLVED
```

## Project Structure

```text
intelligent-support-platform/
│
├── backend/
│   │
│   ├── app/
│   │   │
│   │   ├── database/
│   │   │   └── database.py
│   │   │
│   │   ├── models/
│   │   │   └── models.py
│   │   │
│   │   ├── api/
│   │   │   └── tickets.py
│   │   │
│   │   ├── schemas/
│   │   │   └── ticket.py
│   │   │
│   │   ├── services/
│   │   │   ├── classifier.py
│   │   │   └── router.py
│   │   │
│   │   └── main.py
│   │
│   ├── tests/
│   │   └── test_classifier.py
│   │
│   ├── requirements.txt
│   └── ...
│
├── frontend/
│   │
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── ...
│   │
│   ├── package.json
│   └── ...
│
├── .gitignore
└── README.md
```

## Local Setup

### Prerequisites

Make sure the following are installed:

- Python 3.12+
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd intelligent-support-platform
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn app.main:app --reload --port 8002
```

Backend:

```text
http://127.0.0.1:8002
```

FastAPI Swagger documentation:

```text
http://127.0.0.1:8002/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

## Running the Application

Run both the backend and frontend servers.

### Terminal 1 — Backend

```powershell
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload --port 8002
```

### Terminal 2 — Frontend

```powershell
cd frontend
npm run dev
```

Then open:

```text
http://localhost:5173
```

## API Documentation

FastAPI automatically provides interactive API documentation.

Open:

```text
http://127.0.0.1:8002/docs
```

The documentation can be used to test:

- Ticket creation
- Ticket retrieval
- Ticket filtering
- Single-ticket retrieval
- Ticket status updates

## Testing

Backend tests can be executed using:

```bash
cd backend
pytest
```

The project includes tests for the ticket classification logic.

## Design Goals

The project focuses on four practical customer-support problems.

### 1. Manual Ticket Triage

Incoming tickets can require manual review before reaching the appropriate team.

The system automates the initial classification step.

### 2. Inconsistent Prioritization

Different support agents may interpret urgency differently.

The classification layer applies consistent priority logic.

### 3. Manual Team Assignment

Tickets can be routed to the wrong team or require unnecessary manual intervention.

The routing layer automatically maps ticket categories and priorities to support teams.

### 4. Lack of Decision Transparency

Automated decisions can be difficult for agents to understand.

The system provides explanations for its category and priority decisions.

## Engineering Highlights

This project demonstrates:

- Full-stack application development
- REST API design
- FastAPI backend development
- React frontend development
- SQLAlchemy ORM
- Relational data modeling
- Database-backed workflows
- Service-oriented backend structure
- AI-assisted classification
- Explainable automation
- Rule-based support routing
- Ticket lifecycle management
- Dashboard analytics
- API integration
- Backend testing

## Why This Project Matters

Customer-support platforms receive large numbers of requests that must be classified, prioritized, and routed before an agent can effectively handle them.

This project demonstrates how intelligent automation can reduce repetitive triage work while keeping human agents in control of the final support workflow.

The focus is not simply on generating a classification. The system connects:

```text
Classification
      +
Priority
      +
Explanation
      +
Routing
      +
Workflow
      +
Operational Dashboard
```

into one integrated support workflow.

## Future Improvements

Potential future extensions include:

- SLA monitoring
- Response-time prediction
- Agent performance analytics
- Knowledge-base recommendations
- Similar-ticket retrieval
- Customer sentiment analysis
- Authentication and role-based access
- PostgreSQL deployment
- Cloud deployment
- LLM-based ticket summarization
- Automated response suggestions

These are intentionally kept outside the current core implementation.

## Project status

**Core implementation completed.**

The current version includes the core ticket intelligence, classification, priority detection, explainability, routing, workflow management, filtering, analytics, and operational dashboard.

## Author

**Likitha Nayudu**

GitHub: 'likitha-281'