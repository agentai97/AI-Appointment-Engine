import React, { useState, useEffect } from 'react';
import {
  Appointment,
  NoShowPrediction,
  getAppointments,
  createAppointment,
  createPatient,
  getNoShowPrediction,
} from './services/api';
import './App.css';

function App() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [predictions, setPredictions] = useState<Record<number, NoShowPrediction>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');

  const fetchAppointmentsAndPredictions = async () => {
    try {
      setLoading(true);
      const appointmentData = await getAppointments();
      setAppointments(appointmentData);

      // Fetch predictions for each appointment
      const predictionPromises = appointmentData.map(apt => getNoShowPrediction(apt.id));
      const predictionResults = await Promise.all(predictionPromises);

      const preds: Record<number, NoShowPrediction> = {};
      predictionResults.forEach(p => {
        preds[p.appointment_id] = p;
      });
      setPredictions(preds);

      setError(null);
    } catch (err) {
      setError('Failed to load appointments or predictions. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointmentsAndPredictions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newPatient = await createPatient({
        first_name: firstName,
        last_name: lastName,
        phone_number: phone,
      });

      await createAppointment({
        patient_id: newPatient.id,
        appointment_time: new Date(appointmentTime).toISOString(),
      });

      setFirstName('');
      setLastName('');
      setPhone('');
      setAppointmentTime('');
      fetchAppointmentsAndPredictions(); // Refetch everything
    } catch (err) {
      setError('Failed to create appointment.');
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Clinic Appointment Dashboard</h1>
      </header>
      <main>
        <div className="form-container">
          <h2>Create New Appointment</h2>
          <form onSubmit={handleSubmit}>
            <input type="text" placeholder="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            <input type="text" placeholder="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            <input type="tel" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            <input type="datetime-local" value={appointmentTime} onChange={(e) => setAppointmentTime(e.target.value)} required />
            <button type="submit">Book Appointment</button>
          </form>
        </div>

        <div className="appointments-list">
          <h2>Upcoming Appointments</h2>
          {loading && <p>Loading...</p>}
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <ul>
            {appointments.map((apt) => (
              <li key={apt.id}>
                <strong>{new Date(apt.appointment_time).toLocaleString()}</strong> -{' '}
                {apt.patient.first_name} {apt.patient.last_name} ({apt.status})
                {predictions[apt.id]?.is_high_risk && (
                  <span className="risk-badge" title={predictions[apt.id].risk_reason}>
                    High Risk
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </main>
    </div>
  );
}

export default App;
