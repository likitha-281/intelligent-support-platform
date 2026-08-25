from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database.database import SessionLocal
from app.models.models import Ticket
from app.schemas.ticket import TicketCreate, TicketResponse

from app.services.classifier import classify_ticket
from app.services.router import assign_team


router = APIRouter(
    prefix="/tickets",
    tags=["Tickets"]
)


# ============================================================
# DATABASE DEPENDENCY
# ============================================================

def get_db():

    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()


# ============================================================
# TICKET STATUS UPDATE SCHEMA
# ============================================================

class TicketStatusUpdate(BaseModel):

    status: str


# ============================================================
# CREATE TICKET
# ============================================================

@router.post(
    "/",
    response_model=TicketResponse,
    status_code=201
)
def create_ticket(
    ticket: TicketCreate,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # 1. Classify ticket
    # --------------------------------------------------------

    classification = classify_ticket(
        ticket.subject,
        ticket.description
    )


    # --------------------------------------------------------
    # 2. Assign support team
    # --------------------------------------------------------

    assigned_team = assign_team(
        classification["category"],
        classification["priority"]
    )


    # --------------------------------------------------------
    # 3. Create database record
    # --------------------------------------------------------

    new_ticket = Ticket(

        customer_name=ticket.customer_name,

        customer_email=ticket.customer_email,

        subject=ticket.subject,

        description=ticket.description,

        category=classification["category"],

        priority=classification["priority"],

        category_reason=classification["category_reason"],

        priority_reason=classification["priority_reason"],

        explanation=classification["explanation"],

        assigned_team=assigned_team,

        status="OPEN"
    )


    # --------------------------------------------------------
    # 4. Save ticket
    # --------------------------------------------------------

    db.add(new_ticket)

    db.commit()

    db.refresh(new_ticket)

    return new_ticket


# ============================================================
# GET TICKETS
# WITH SEARCH + FILTERS
# ============================================================

@router.get(
    "/",
    response_model=list[TicketResponse]
)
def get_tickets(
    status: str | None = None,
    priority: str | None = None,
    category: str | None = None,
    assigned_team: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db)
):

    query = db.query(Ticket)


    # --------------------------------------------------------
    # Filter by status
    # --------------------------------------------------------

    if status:

        query = query.filter(
            Ticket.status == status
        )


    # --------------------------------------------------------
    # Filter by priority
    # --------------------------------------------------------

    if priority:

        query = query.filter(
            Ticket.priority == priority
        )


    # --------------------------------------------------------
    # Filter by category
    # --------------------------------------------------------

    if category:

        query = query.filter(
            Ticket.category == category
        )


    # --------------------------------------------------------
    # Filter by assigned team
    # --------------------------------------------------------

    if assigned_team:

        query = query.filter(
            Ticket.assigned_team == assigned_team
        )


    # --------------------------------------------------------
    # Search
    #
    # Searches:
    # customer name
    # customer email
    # subject
    # description
    # --------------------------------------------------------

    if search:

        search_text = f"%{search}%"

        query = query.filter(
            Ticket.customer_name.ilike(search_text)
            |
            Ticket.customer_email.ilike(search_text)
            |
            Ticket.subject.ilike(search_text)
            |
            Ticket.description.ilike(search_text)
        )


    # --------------------------------------------------------
    # Return newest tickets first
    # --------------------------------------------------------

    return (
        query
        .order_by(
            Ticket.created_at.desc()
        )
        .all()
    )


# ============================================================
# GET SINGLE TICKET
# ============================================================

@router.get(
    "/{ticket_id}",
    response_model=TicketResponse
)
def get_ticket(
    ticket_id: int,
    db: Session = Depends(get_db)
):

    ticket = (
        db.query(Ticket)
        .filter(
            Ticket.id == ticket_id
        )
        .first()
    )


    if not ticket:

        raise HTTPException(
            status_code=404,
            detail="Ticket not found"
        )


    return ticket


# ============================================================
# UPDATE TICKET STATUS
# ============================================================

@router.patch(
    "/{ticket_id}/status",
    response_model=TicketResponse
)
def update_ticket_status(
    ticket_id: int,
    status_update: TicketStatusUpdate,
    db: Session = Depends(get_db)
):

    # --------------------------------------------------------
    # 1. Find ticket
    # --------------------------------------------------------

    ticket = (
        db.query(Ticket)
        .filter(
            Ticket.id == ticket_id
        )
        .first()
    )


    # --------------------------------------------------------
    # 2. Ticket not found
    # --------------------------------------------------------

    if not ticket:

        raise HTTPException(
            status_code=404,
            detail="Ticket not found"
        )


    # --------------------------------------------------------
    # 3. Validate status
    # --------------------------------------------------------

    allowed_statuses = {
        "OPEN",
        "IN_PROGRESS",
        "RESOLVED"
    }


    if status_update.status not in allowed_statuses:

        raise HTTPException(
            status_code=400,
            detail=(
                "Invalid status. "
                "Use OPEN, IN_PROGRESS, or RESOLVED."
            )
        )


    # --------------------------------------------------------
    # 4. Update status
    # --------------------------------------------------------

    ticket.status = status_update.status


    # --------------------------------------------------------
    # 5. Save changes
    # --------------------------------------------------------

    db.commit()

    db.refresh(ticket)

    return ticket