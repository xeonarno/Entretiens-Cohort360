from typing import ClassVar

from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from medical.medications.domain.models import Medication
from medical.patients.domain.models import Patient


class ExistingApiCompatibilityTests(TestCase):
    martin: ClassVar[Patient]
    durand: ClassVar[Patient]

    @classmethod
    def setUpTestData(cls):
        cls.martin = Patient.objects.create(last_name="Martin", first_name="Jeanne", birth_date="1992-03-10")
        cls.durand = Patient.objects.create(last_name="Durand", first_name="Jean", birth_date="1980-05-20")
        Patient.objects.create(last_name="Bernard", first_name="Paul")

        Medication.objects.create(code="PARA500", label="Paracetamol 500mg", status=Medication.STATUS_ACTIF)
        Medication.objects.create(code="IBU200", label="Ibuprofen 200mg", status=Medication.STATUS_SUPPR)

    def setUp(self):
        self.client = APIClient()

    def test_patient_list_available(self):
        response = self.client.get(reverse("patient-list"))
        self.assertEqual(response.status_code, 200)
        self.assertGreaterEqual(len(response.json()), 3)

    def test_patient_route_has_no_trailing_slash(self):
        response = self.client.get(f"{reverse('patient-list')}/")
        self.assertEqual(response.status_code, 404)

    def test_patient_filter_nom(self):
        response = self.client.get(reverse("patient-list"), {"nom": "mart"})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(all("mart" in item["last_name"].lower() for item in response.json()))

    def test_patient_filter_last_name_alias(self):
        response = self.client.get(reverse("patient-list"), {"last_name": "mart"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.martin.id])

    def test_patient_filter_first_name_alias(self):
        response = self.client.get(reverse("patient-list"), {"first_name": "jeanne"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.martin.id])

    def test_patient_filter_birth_date_alias(self):
        response = self.client.get(reverse("patient-list"), {"birth_date": "1980-05-20"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.json()], [self.durand.id])

    def test_medication_list_available(self):
        response = self.client.get(reverse("medication-list"))
        self.assertEqual(response.status_code, 200)
        self.assertGreaterEqual(len(response.json()), 2)

    def test_medication_filter_status(self):
        response = self.client.get(reverse("medication-list"), {"status": "actif"})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(all(item["status"] == "actif" for item in response.json()))

    def test_patient_filter_id_supports_comma_separated_values(self):
        response = self.client.get(reverse("patient-list"), {"id": f"{self.martin.id},{self.durand.id}"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual({item["id"] for item in response.json()}, {self.martin.id, self.durand.id})

    def test_patient_filter_id_supports_repeated_query_params(self):
        response = self.client.get(f"{reverse('patient-list')}?id={self.martin.id}&id={self.durand.id}")
        self.assertEqual(response.status_code, 200)
        self.assertEqual({item["id"] for item in response.json()}, {self.martin.id, self.durand.id})

    def test_patient_filter_id_ignores_non_numeric_values(self):
        response = self.client.get(reverse("patient-list"), {"id": "abc"})
        self.assertEqual(response.status_code, 200)
        self.assertGreaterEqual(len(response.json()), 3)
