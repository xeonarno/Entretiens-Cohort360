from datetime import date
from typing import ClassVar

from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from medical.medications.domain.models import Medication
from medical.patients.domain.models import Patient
from medical.prescriptions.domain.models import Prescription


class PrescriptionApiTests(TestCase):
    patient_one: ClassVar[Patient]
    patient_two: ClassVar[Patient]
    medication_one: ClassVar[Medication]
    medication_two: ClassVar[Medication]
    prescription_one: ClassVar[Prescription]
    prescription_two: ClassVar[Prescription]

    @classmethod
    def setUpTestData(cls):
        cls.patient_one = Patient.objects.create(last_name="Martin", first_name="Jeanne", birth_date="1992-03-10")
        cls.patient_two = Patient.objects.create(last_name="Durand", first_name="Jean", birth_date="1980-05-20")

        cls.medication_one = Medication.objects.create(
            code="PARA500",
            label="Paracetamol 500mg",
            status=Medication.STATUS_ACTIF,
        )
        cls.medication_two = Medication.objects.create(
            code="IBU200",
            label="Ibuprofen 200mg",
            status=Medication.STATUS_SUPPR,
        )

        cls.prescription_one = Prescription.objects.create(
            patient=cls.patient_one,
            medication=cls.medication_one,
            start_date=date(2026, 3, 10),
            end_date=date(2026, 3, 20),
            status=Prescription.Status.VALIDE,
            comment="Take after breakfast.",
        )
        cls.prescription_two = Prescription.objects.create(
            patient=cls.patient_two,
            medication=cls.medication_two,
            start_date=date(2026, 4, 1),
            end_date=date(2026, 4, 10),
            status=Prescription.Status.EN_ATTENTE,
            comment="Pending validation.",
        )

    def setUp(self):
        self.client = APIClient()

    def test_prescription_list_available(self):
        response = self.client.get(reverse("prescription-list"))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()), 2)

    def test_prescription_retrieve_available(self):
        response = self.client.get(reverse("prescription-detail", args=[self.prescription_one.id]))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["id"], self.prescription_one.id)
        self.assertEqual(response.json()["patient"]["id"], self.patient_one.id)

    def test_prescription_create_succeeds_with_valid_payload(self):
        payload = {
            "patient_id": self.patient_one.id,
            "medication_id": self.medication_two.id,
            "start_date": "2026-05-01",
            "end_date": "2026-05-15",
            "status": "valide",
            "comment": "Created through API.",
        }

        response = self.client.post(reverse("prescription-list"), payload, format="json")

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Prescription.objects.count(), 3)
        self.assertEqual(response.json()["patient"]["id"], self.patient_one.id)
        self.assertEqual(response.json()["medication"]["id"], self.medication_two.id)

    def test_prescription_create_rejects_invalid_date_range(self):
        payload = {
            "patient_id": self.patient_one.id,
            "medication_id": self.medication_one.id,
            "start_date": "2026-05-15",
            "end_date": "2026-05-01",
            "status": "valide",
        }

        response = self.client.post(reverse("prescription-list"), payload, format="json")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.json()["end_date"],
            ["end_date must be greater than or equal to start_date"],
        )

    def test_prescription_create_rejects_unknown_patient(self):
        payload = {
            "patient_id": 99999,
            "medication_id": self.medication_one.id,
            "start_date": "2026-05-01",
            "end_date": "2026-05-15",
            "status": "valide",
        }

        response = self.client.post(reverse("prescription-list"), payload, format="json")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["patient_id"], ["patient does not exist"])

    def test_prescription_create_rejects_unknown_medication(self):
        payload = {
            "patient_id": self.patient_one.id,
            "medication_id": 99999,
            "start_date": "2026-05-01",
            "end_date": "2026-05-15",
            "status": "valide",
        }

        response = self.client.post(reverse("prescription-list"), payload, format="json")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["medication_id"], ["medication does not exist"])

    def test_prescription_create_rejects_invalid_status(self):
        payload = {
            "patient_id": self.patient_one.id,
            "medication_id": self.medication_one.id,
            "start_date": "2026-05-01",
            "end_date": "2026-05-15",
            "status": "archived",
        }

        response = self.client.post(reverse("prescription-list"), payload, format="json")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["status"], ["invalid status"])

    def test_prescription_filters_work_together(self):
        response = self.client.get(
            reverse("prescription-list"),
            {
                "patient": self.patient_one.id,
                "status": Prescription.Status.VALIDE,
                "start_date_gte": "2026-03-01",
                "end_date_lte": "2026-03-31",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.prescription_one.id])

    def test_prescription_filter_by_patient(self):
        response = self.client.get(reverse("prescription-list"), {"patient": self.patient_one.id})

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.prescription_one.id])

    def test_prescription_filter_by_medication(self):
        response = self.client.get(reverse("prescription-list"), {"medication": self.medication_two.id})

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.prescription_two.id])

    def test_prescription_filter_by_status(self):
        response = self.client.get(
            reverse("prescription-list"),
            {"status": Prescription.Status.EN_ATTENTE},
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.prescription_two.id])

    def test_prescription_filter_by_start_date_gte(self):
        response = self.client.get(reverse("prescription-list"), {"start_date_gte": "2026-03-15"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.prescription_two.id])

    def test_prescription_filter_by_start_date_lte(self):
        response = self.client.get(reverse("prescription-list"), {"start_date_lte": "2026-03-15"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.prescription_one.id])

    def test_prescription_filter_by_end_date_gte(self):
        response = self.client.get(reverse("prescription-list"), {"end_date_gte": "2026-03-25"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.prescription_two.id])

    def test_prescription_filter_by_end_date_lte(self):
        response = self.client.get(reverse("prescription-list"), {"end_date_lte": "2026-03-25"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.prescription_one.id])

    def test_patch_reuses_existing_dates_and_enforces_invariant(self):
        response = self.client.patch(
            reverse("prescription-detail", args=[self.prescription_one.id]),
            {"start_date": "2026-03-25"},
            format="json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.json()["end_date"],
            ["end_date must be greater than or equal to start_date"],
        )

    def test_patch_updates_partial_payload(self):
        response = self.client.patch(
            reverse("prescription-detail", args=[self.prescription_one.id]),
            {"end_date": "2026-03-25", "comment": "Updated follow-up."},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.prescription_one.refresh_from_db()
        self.assertEqual(str(self.prescription_one.end_date), "2026-03-25")
        self.assertEqual(self.prescription_one.comment, "Updated follow-up.")

    def test_put_replaces_full_payload(self):
        payload = {
            "patient_id": self.patient_two.id,
            "medication_id": self.medication_one.id,
            "start_date": "2026-06-01",
            "end_date": "2026-06-12",
            "status": "suppr",
            "comment": "Superseded by another prescription.",
        }

        response = self.client.put(
            reverse("prescription-detail", args=[self.prescription_one.id]),
            payload,
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.prescription_one.refresh_from_db()
        self.assertEqual(self.prescription_one.patient_id, self.patient_two.id)
        self.assertEqual(self.prescription_one.status, Prescription.Status.SUPPR)

    def test_suppr_is_a_status_and_does_not_delete(self):
        response = self.client.patch(
            reverse("prescription-detail", args=[self.prescription_two.id]),
            {"status": "suppr"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(Prescription.objects.filter(id=self.prescription_two.id).exists())
        self.assertEqual(Prescription.objects.get(id=self.prescription_two.id).status, Prescription.Status.SUPPR)
