import importlib

from django.apps import apps
from django.contrib.admin.sites import site
from django.core.management import call_command
from django.test import Client, TestCase
from django.urls import reverse
from rest_framework.test import APIClient

from medical.medications.domain.models import Medication
from medical.patients.domain.models import Patient
from medical.prescriptions.domain.models import Prescription
from medical.seeds.demo_data import seed_demo_data


class DocumentationAndInfrastructureTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_api_root_returns_ok_payload(self):
        response = self.client.get(reverse("api-root"))

        self.assertEqual(response.status_code, 200)
        payload = response.json()
        self.assertEqual(payload["status"], "ok")
        self.assertEqual(payload["resources"]["patients"], "/Patient")
        self.assertEqual(payload["health"], reverse("api-health"))

    def test_api_health_returns_ok_payload(self):
        response = self.client.get(reverse("api-health"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})

    def test_schema_contains_prescription_path(self):
        response = self.client.get(
            reverse("api-schema"),
            HTTP_ACCEPT="application/vnd.oai.openapi+json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("/Prescription", response.json()["paths"])

    def test_schema_describes_prescription_operations_and_filters(self):
        response = self.client.get(
            reverse("api-schema"),
            HTTP_ACCEPT="application/vnd.oai.openapi+json",
        )

        self.assertEqual(response.status_code, 200)
        schema = response.json()
        prescription_path = schema["paths"]["/Prescription"]

        self.assertIn("get", prescription_path)
        self.assertIn("post", prescription_path)

        parameter_names = {
            parameter["name"]
            for parameter in prescription_path["get"]["parameters"]
        }
        self.assertEqual(
            parameter_names,
            {
                "patient",
                "medication",
                "status",
                "start_date_gte",
                "start_date_lte",
                "end_date_gte",
                "end_date_lte",
            },
        )

    def test_schema_describes_prescription_write_payload(self):
        response = self.client.get(
            reverse("api-schema"),
            HTTP_ACCEPT="application/vnd.oai.openapi+json",
        )

        self.assertEqual(response.status_code, 200)
        schema = response.json()
        request_ref = schema["paths"]["/Prescription"]["post"]["requestBody"]["content"]["application/json"]["schema"]["$ref"]
        component_name = request_ref.rsplit("/", 1)[-1]
        request_schema = schema["components"]["schemas"][component_name]

        self.assertEqual(
            set(request_schema["properties"].keys()),
            {"patient_id", "medication_id", "start_date", "end_date", "status", "comment"},
        )
        self.assertEqual(
            set(request_schema["required"]),
            {"patient_id", "medication_id", "start_date", "end_date", "status"},
        )

    def test_swagger_and_redoc_endpoints_resolve(self):
        self.assertEqual(self.client.get(reverse("api-docs")).status_code, 200)
        self.assertEqual(self.client.get(reverse("api-redoc")).status_code, 200)

    def test_seed_demo_module_import_has_no_side_effect(self):
        Patient.objects.create(last_name="Martin", first_name="Jeanne")
        Medication.objects.create(code="PARA500", label="Paracetamol 500mg", status=Medication.STATUS_ACTIF)

        importlib.reload(importlib.import_module("medical.management.commands.seed_demo"))

        self.assertEqual(Patient.objects.count(), 1)
        self.assertEqual(Medication.objects.count(), 1)

    def test_seed_demo_creates_expected_counts_and_is_repeatable(self):
        call_command("seed_demo", patients=4, medications=3, prescriptions=6)
        self.assertEqual(Patient.objects.count(), 4)
        self.assertEqual(Medication.objects.count(), 3)
        self.assertEqual(Prescription.objects.count(), 6)

        call_command("seed_demo", patients=4, medications=3, prescriptions=6)
        self.assertEqual(Patient.objects.count(), 4)
        self.assertEqual(Medication.objects.count(), 3)
        self.assertEqual(Prescription.objects.count(), 6)

    def test_seed_demo_default_creates_around_thirty_prescriptions(self):
        call_command("seed_demo")

        self.assertEqual(Patient.objects.count(), 10)
        self.assertEqual(Medication.objects.count(), 5)
        self.assertEqual(Prescription.objects.count(), 30)

    def test_seed_demo_data_can_skip_prescription_generation(self):
        patients, medications, prescriptions = seed_demo_data(
            patient_total=2,
            medication_total=2,
            prescription_total=0,
        )

        self.assertEqual(len(patients), 2)
        self.assertEqual(len(medications), 2)
        self.assertEqual(len(prescriptions), 0)
        self.assertEqual(Prescription.objects.count(), 0)

    def test_app_registry_loads_models_without_medical_models_module(self):
        self.assertIs(apps.get_model("medical", "Patient"), Patient)
        self.assertIs(apps.get_model("medical", "Medication"), Medication)
        self.assertIs(apps.get_model("medical", "Prescription"), Prescription)

    def test_models_are_registered_in_admin(self):
        self.assertIn(Patient, site._registry)
        self.assertIn(Medication, site._registry)
        self.assertIn(Prescription, site._registry)


class AdminSmokeTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.password = "password123"
        cls.admin_user = apps.get_model("auth", "User").objects.create_superuser(
            username="admin",
            email="admin@example.com",
            password=cls.password,
        )

    def setUp(self):
        self.client = Client()
        logged_in = self.client.login(username=self.admin_user.username, password=self.password)
        self.assertTrue(logged_in)

    def test_admin_index_resolves_for_superuser(self):
        response = self.client.get(reverse("admin:index"))

        self.assertEqual(response.status_code, 200)

    def test_patient_admin_changelist_resolves_for_superuser(self):
        response = self.client.get(reverse("admin:medical_patient_changelist"))

        self.assertEqual(response.status_code, 200)

    def test_medication_admin_changelist_resolves_for_superuser(self):
        response = self.client.get(reverse("admin:medical_medication_changelist"))

        self.assertEqual(response.status_code, 200)

    def test_prescription_admin_changelist_resolves_for_superuser(self):
        response = self.client.get(reverse("admin:medical_prescription_changelist"))

        self.assertEqual(response.status_code, 200)
