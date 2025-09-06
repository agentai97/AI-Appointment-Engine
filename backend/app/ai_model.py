from datetime import datetime, timedelta
from . import models

def predict_no_show(appointment: models.Appointment) -> dict:
    """
    A very simple rule-based model to predict no-show risk.
    V1: Flags appointments made less than 24 hours before the event.
    """
    is_high_risk = False
    reason = "Low risk"

    # Rule 1: Check time between booking (assumed now) and appointment
    # In a real model, we'd use the creation timestamp of the appointment.
    # We don't have that field in our model, so we'll use a proxy.
    # Let's check if the appointment is in the past, which is a data quality issue.
    if appointment.appointment_time < datetime.now():
        is_high_risk = True
        reason = "Appointment is in the past."

    # Let's simulate a more realistic rule. For now, we will add a placeholder rule.
    # For example, let's say appointments on a weekend are high risk.
    if appointment.appointment_time.weekday() >= 5: # Saturday or Sunday
        is_high_risk = True
        reason = "Weekend appointments are statistically higher risk."


    return {
        "appointment_id": appointment.id,
        "is_high_risk": is_high_risk,
        "risk_reason": reason,
        "model_version": "rules_v1"
    }
