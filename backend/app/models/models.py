from datetime import datetime

from sqlalchemy import Column
from sqlalchemy import DateTime
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Text

from app.database.database import Base


class Ticket(Base):

    __tablename__ = "tickets"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    customer_name = Column(
        String(100),
        nullable=False
    )

    customer_email = Column(
        String(150),
        nullable=False
    )

    subject = Column(
        String(200),
        nullable=False
    )

    description = Column(
        Text,
        nullable=False
    )

    # ============================================================
    # AI CLASSIFICATION
    # ============================================================

    category = Column(
        String(50),
        nullable=True
    )

    priority = Column(
        String(20),
        nullable=True
    )

    category_reason = Column(
        Text,
        nullable=True
    )

    priority_reason = Column(
        Text,
        nullable=True
    )

    explanation = Column(
        Text,
        nullable=True
    )

    # ============================================================
    # ROUTING
    # ============================================================

    assigned_team = Column(
        String(50),
        nullable=True
    )

    # ============================================================
    # TICKET STATUS
    # ============================================================

    status = Column(
        String(30),
        default="OPEN",
        nullable=False
    )

    # ============================================================
    # TIMESTAMPS
    # ============================================================

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )