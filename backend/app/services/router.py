TEAM_ROUTING = {
    "PAYMENT": "Billing Team",
    "ACCOUNT": "Account Support",
    "TECHNICAL": "Technical Support",
    "DELIVERY": "Logistics Team",
    "GENERAL": "General Support",
}


def assign_team(category: str, priority: str) -> str:
    """
    Assign a support team based on the
    classified ticket category.
    """

    return TEAM_ROUTING.get(
        category,
        "General Support"
    )