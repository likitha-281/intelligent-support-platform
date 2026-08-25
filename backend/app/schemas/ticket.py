from datetime import datetime

from pydantic import BaseModel, ConfigDict


# ============================================================
# CREATE TICKET
# ============================================================

class TicketCreate(BaseModel):

    customer_name: str

    customer_email: str

    subject: str

    description: str


# ============================================================
# TICKET RESPONSE
# ============================================================

class TicketResponse(BaseModel):

    id: int

    customer_name: str

    customer_email: str

    subject: str

    description: str

    category: str | None

    priority: str | None

    category_reason: str | None

    priority_reason: str | None

    explanation: str | None

    assigned_team: str | None

    status: str

    created_at: datetime

    updated_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )