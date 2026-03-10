from unittest.mock import patch

from datetime import date
from typing import ClassVar, cast

from django.core.exceptions import ValidationError
from django.test import TestCase
from rest_framework import serializers as drf_serializers

from medical.medications.domain.models import Medication
from medical.patients.domain.models import Patient
from medical.prescriptions.domain.models import Prescription
from medical.prescriptions.api.serializers import PrescriptionWriteSerializer


class PrescriptionDomainTests(TestCase):
    patient: ClassVar[Patient]
    medication: ClassVar[Medication]

    @classmethod
    def setUpTestData(cls):
        cls.patient = Patient.objects.create(last_name="Martin", first_name="Jeanne")
        cls.medication = Medication.objects.create(
            code="PARA500",
            label="Paracetamol 500mg",
            status=Medication.STATUS_ACTIF,
        )

    def test_full_clean_rejects_invalid_date_range(self):
        prescription = Prescription(
            patient=self.patient,
            medication=self.medication,
            start_date=date(2026, 5, 10),
            end_date=date(2026, 5, 1),
            status=Prescription.Status.VALIDE,
        )

        with self.assertRaises(ValidationError) as error:
            prescription.full_clean()

        self.assertEqual(
            error.exception.message_dict["end_date"],
            ["end_date must be greater than or equal to start_date"],
        )

    def test_write_serializer_surfaces_model_validation_errors(self):
        serializer = PrescriptionWriteSerializer(
            data={
                "patient_id": self.patient.id,
                "medication_id": self.medication.id,
                "start_date": "2026-05-10",
                "end_date": "2026-05-12",
                "status": "valide",
                "comment": "Serializer coverage test.",
            }
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)

        with patch(
            "medical.prescriptions.api.serializers.Prescription.save",
            side_effect=ValidationError({"status": ["invalid status"]}),
        ):
            with self.assertRaises(drf_serializers.ValidationError) as error:
                serializer.save()

        detail = cast(dict[str, list[str]], error.exception.detail)
        self.assertEqual(detail["status"], ["invalid status"])
