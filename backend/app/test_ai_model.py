import unittest
from datetime import datetime, timedelta
from .ai_model import predict_no_show
from .models import Appointment

class TestAIModel(unittest.TestCase):

    def test_weekend_appointment_is_high_risk(self):
        """
        Tests that an appointment on a weekend is flagged as high risk.
        We'll find the next Saturday for the test.
        """
        today = datetime.now()
        saturday = today + timedelta(days=(5 - today.weekday() + 7) % 7)

        # Mock appointment object
        mock_appointment = Appointment(
            id=1,
            appointment_time=saturday,
            patient_id=1
        )

        prediction = predict_no_show(mock_appointment)
        self.assertTrue(prediction['is_high_risk'])
        self.assertEqual(prediction['risk_reason'], "Weekend appointments are statistically higher risk.")

    def test_weekday_appointment_is_low_risk(self):
        """
        Tests that an appointment on a weekday is not flagged as high risk.
        We'll find the next Monday for the test.
        """
        today = datetime.now()
        monday = today + timedelta(days=(0 - today.weekday() + 7) % 7)

        # Mock appointment object
        mock_appointment = Appointment(
            id=2,
            appointment_time=monday,
            patient_id=2
        )

        prediction = predict_no_show(mock_appointment)
        self.assertFalse(prediction['is_high_risk'])

    def test_past_appointment_is_high_risk(self):
        """
        Tests that an appointment in the past is flagged as high risk.
        """
        past_time = datetime.now() - timedelta(hours=1)

        mock_appointment = Appointment(
            id=3,
            appointment_time=past_time,
            patient_id=3
        )

        prediction = predict_no_show(mock_appointment)
        self.assertTrue(prediction['is_high_risk'])
        self.assertEqual(prediction['risk_reason'], "Appointment is in the past.")

if __name__ == '__main__':
    unittest.main()
