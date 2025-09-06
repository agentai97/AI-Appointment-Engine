const API_URL = "http://localhost:8000";

export interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  phone_number: string;
}

export interface Appointment {
  id: number;
  patient_id: number;
  appointment_time: string; // ISO 8601 format
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  patient: Patient;
}

export interface NoShowPrediction {
    appointment_id: number;
    is_high_risk: boolean;
    risk_reason: string;
}

export const getAppointments = async (): Promise<Appointment[]> => {
  const response = await fetch(`${API_URL}/appointments/`);
  if (!response.ok) {
    throw new Error("Failed to fetch appointments");
  }
  return response.json();
};

export const createAppointment = async (appointment: {
  patient_id: number;
  appointment_time: string;
}): Promise<Appointment> => {
  const response = await fetch(`${API_URL}/appointments/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(appointment),
  });
  if (!response.ok) {
    throw new Error("Failed to create appointment");
  }
  return response.json();
};

export const createPatient = async (patient: {
  first_name: string;
  last_name: string;
  phone_number: string;
}): Promise<Patient> => {
    const response = await fetch(`${API_URL}/patients/`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(patient),
    });
    if (!response.ok) {
        throw new Error("Failed to create patient");
    }
    return response.json();
};

export const getNoShowPrediction = async (appointmentId: number): Promise<NoShowPrediction> => {
    const response = await fetch(`${API_URL}/appointments/${appointmentId}/predict_no_show`);
    if (!response.ok) {
        throw new Error("Failed to fetch no-show prediction");
    }
    return response.json();
};
