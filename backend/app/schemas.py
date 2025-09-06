import enum
from pydantic import BaseModel
from datetime import datetime
from typing import Optional

# Enum for status, mirroring the one in models
class AppointmentStatus(str, enum.Enum):
    SCHEDULED = "scheduled"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    NO_SHOW = "no_show"

# Patient Schemas
class PatientBase(BaseModel):
    first_name: str
    last_name: str
    phone_number: str

class PatientCreate(PatientBase):
    pass

class Patient(PatientBase):
    id: int

    class Config:
        orm_mode = True

# AI Model Schemas
class NoShowPrediction(BaseModel):
    appointment_id: int
    is_high_risk: bool
    risk_reason: str
    model_version: str

# Appointment Schemas
class AppointmentBase(BaseModel):
    appointment_time: datetime
    status: AppointmentStatus = AppointmentStatus.SCHEDULED

class AppointmentCreate(AppointmentBase):
    patient_id: int

class Appointment(AppointmentBase):
    id: int
    patient_id: int
    patient: Patient  # Nest the patient details in the appointment response

    class Config:
        orm_mode = True
