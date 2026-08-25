# Intelligent Support Center

A full-stack customer support platform that helps classify, prioritize, and route support tickets automatically.

## About

This project was built to automate the initial ticket-triage process.

When a customer creates a ticket, the backend analyzes the subject and description, assigns a category and priority, generates an explanation for the decision, and routes the ticket to the appropriate support team.

The React dashboard then lets support agents search, filter, review, and update tickets through their lifecycle.

## Features

- Create and manage support tickets
- Automatic ticket classification
- Priority detection
- Explanation for classification and priority decisions
- Automatic support-team assignment
- Ticket search
- Filter by status, priority, category, and team
- Ticket status workflow
- Dashboard with ticket statistics
- Category distribution
- Team workload
- Detailed ticket view
- REST API
- FastAPI Swagger documentation

## How It Works

```text
Customer creates a ticket
          |
          v
     Ticket API
          |
          v
     Classifier
          |
      +---+---+
      |       |
      v       v
   Category  Priority
      |       |
      +---+---+
          |
          v
      Explanation
          |
          v
      Team Router
          |
          v
       Database
          |
          v
    React Dashboard
          |
          v
   Agent updates status
```

## Example

A customer submits:

```text
Subject:
Urgent payment problem

Description:
My card was charged twice and I need an immediate refund.
```

The system can produce:

```text
Category: PAYMENT
Priority: HIGH
Assigned Team: Billing Team
Status: OPEN
```

The ticket also stores explanations for the category and priority decisions so that the support agent can understand why the ticket was classified that way.

## Ticket Workflow

Tickets can move through:

```text
OPEN
  |
  v
IN_PROGRESS
  |
  v
RESOLVED
```

The status can also be changed back to `OPEN` when a resolved ticket needs to be reopened.

## Dashboard

The dashboard provides an overview of the current support queue.

It includes:

- Total tickets
- Open tickets
- High-priority tickets
- Resolved tickets
- Ticket category distribution
- Team workload

The ticket list can be searched and filtered without changing the overall dashboard statistics.

## Tech Stack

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

## Project Structure

```text
intelligent-support-platform/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── tickets.py
│   │   │
│   │   ├── database/
│   │   │   └── database.py
│   │   │
│   │   ├── models/
│   │   │   └── models.py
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
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── public/
│   │   └── favicon.svg
│   │
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## API Endpoints

### Create a Ticket

```http
POST /tickets/
```

Creates a ticket and runs the classification and routing process.

### Get Tickets

```http
GET /tickets/
```

Supports filtering by:

```text
status
priority
category
assigned_team
```

### Get a Single Ticket

```http
GET /tickets/{ticket_id}
```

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

## Running Locally

### Backend

Go to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the API:

```bash
uvicorn app.main:app --reload --port 8002
```

Backend:

```text
http://127.0.0.1:8002
```

API documentation:

```text
http://127.0.0.1:8002/docs
```

### Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Both servers need to be running for the complete application to work.

## Testing

From the backend directory:

```bash
pytest
```

## Why I Built This

The main idea was to combine backend development, database management, and AI-assisted decision making into one practical application.

Instead of treating ticket classification, routing, and ticket management as separate features, this project connects them into a single workflow that a support team could use.

## Current Status

Core implementation is complete.

The current version focuses on ticket classification, priority detection, explainability, team routing, ticket management, and dashboard analytics.

## Future Improvements

Some possible additions are:

- SLA monitoring
- Customer sentiment analysis
- Knowledge-base recommendations
- Similar-ticket search
- Agent authentication and roles
- PostgreSQL deployment
- Cloud deployment
