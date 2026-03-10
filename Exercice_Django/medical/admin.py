from django.contrib import admin

from medical.medications.domain.models import Medication
from medical.patients.domain.models import Patient
from medical.prescriptions.domain.models import Prescription


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = ("id", "last_name", "first_name", "birth_date")
    search_fields = ("last_name", "first_name")


@admin.register(Medication)
class MedicationAdmin(admin.ModelAdmin):
    list_display = ("id", "code", "label", "status")
    list_filter = ("status",)
    search_fields = ("code", "label")


@admin.register(Prescription)
class PrescriptionAdmin(admin.ModelAdmin):
    list_display = ("id", "patient", "medication", "status", "start_date", "end_date")
    list_filter = ("status", "start_date", "end_date")
    search_fields = (
        "patient__last_name",
        "patient__first_name",
        "medication__code",
        "medication__label",
    )
