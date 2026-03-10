from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import F, Q


class Prescription(models.Model):
    id: int
    patient_id: int
    medication_id: int

    class Status(models.TextChoices):
        VALIDE = "valide", "valide"
        EN_ATTENTE = "en_attente", "en_attente"
        SUPPR = "suppr", "suppr"

    patient = models.ForeignKey("medical.Patient", on_delete=models.CASCADE, related_name="prescriptions")
    medication = models.ForeignKey("medical.Medication", on_delete=models.CASCADE, related_name="prescriptions")
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=16, choices=Status.choices)
    comment = models.TextField(blank=True)

    class Meta:
        ordering = ["id"]
        constraints = [
            models.CheckConstraint(
                condition=Q(end_date__gte=F("start_date")),
                name="prescription_end_date_gte_start_date",
            )
        ]
        indexes = [
            models.Index(fields=["status"], name="prescription_status_idx"),
            models.Index(fields=["start_date"], name="prescription_start_date_idx"),
            models.Index(fields=["end_date"], name="prescription_end_date_idx"),
        ]

    def clean(self):
        super().clean()
        if self.start_date and self.end_date and self.end_date < self.start_date:
            raise ValidationError({"end_date": "end_date must be greater than or equal to start_date"})

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)
