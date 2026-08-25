def classify_ticket(subject: str, description: str):

    text = (
        subject + " " + description
    ).lower()


    # ============================================================
    # CATEGORY DETECTION
    # ============================================================

    if any(
        word in text
        for word in [
            "payment",
            "charged",
            "charge",
            "refund",
            "transaction",
            "card",
            "billing"
        ]
    ):

        category = "PAYMENT"

        category_reason = (
            "Payment-related language was detected "
            "in the ticket."
        )


    elif any(
        word in text
        for word in [
            "login",
            "log in",
            "password",
            "account",
            "sign in"
        ]
    ):

        category = "ACCOUNT"

        category_reason = (
            "Account or authentication-related "
            "language was detected."
        )


    elif any(
        word in text
        for word in [
            "delivery",
            "shipment",
            "package",
            "shipping",
            "order"
        ]
    ):

        category = "DELIVERY"

        category_reason = (
            "Delivery or order-related language "
            "was detected."
        )


    elif any(
        word in text
        for word in [
            "error",
            "bug",
            "crash",
            "not working",
            "technical"
        ]
    ):

        category = "TECHNICAL"

        category_reason = (
            "Technical problem-related language "
            "was detected."
        )


    else:

        category = "GENERAL"

        category_reason = (
            "No specific category keywords were "
            "detected, so the ticket was classified "
            "as GENERAL."
        )


    # ============================================================
    # PRIORITY DETECTION
    # ============================================================

    urgent_words = [
        "urgent",
        "immediately",
        "critical",
        "emergency",
        "asap",
        "charged twice",
        "fraud",
        "cannot access"
    ]


    if any(
        word in text
        for word in urgent_words
    ):

        priority = "HIGH"

        priority_reason = (
            "Urgent or high-impact language was "
            "detected, so the ticket was marked HIGH."
        )

    else:

        priority = "NORMAL"

        priority_reason = (
            "No urgent indicators were detected, "
            "so the ticket was marked NORMAL."
        )


    # ============================================================
    # EXPLANATION
    # ============================================================

    explanation = (
        f"{category_reason} "
        f"{priority_reason}"
    )


    # ============================================================
    # RETURN CLASSIFICATION
    # ============================================================

    return {

        "category": category,

        "priority": priority,

        "category_reason": category_reason,

        "priority_reason": priority_reason,

        "explanation": explanation
    }