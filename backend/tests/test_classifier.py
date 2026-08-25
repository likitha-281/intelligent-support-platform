from app.services.classifier import classify_ticket


def test_payment_ticket():

    result = classify_ticket(
        "Payment failed",
        "My card was charged but the order was not confirmed."
    )

    assert result["category"] == "PAYMENT"


def test_delivery_ticket():

    result = classify_ticket(
        "Package delayed",
        "My shipment has not arrived yet."
    )

    assert result["category"] == "DELIVERY"


def test_high_priority_ticket():

    result = classify_ticket(
        "Urgent account issue",
        "My account has been hacked and I need help immediately."
    )

    assert result["priority"] == "HIGH"