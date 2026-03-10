from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from medical.medications.api.serializers import MedicationSerializer
from medical.medications.domain.models import Medication
from medical.patients.api.serializers import PatientSerializer
from medical.patients.domain.models import Patient
from medical.prescriptions.domain.models import Prescription


class PrescriptionReadSerializer(serializers.ModelSerializer):
    patient = PatientSerializer(read_only=True)
    medication = MedicationSerializer(read_only=True)

    class Meta:
        model = Prescription
        fields = [
            "id",
            "patient",
            "medication",
            "start_date",
            "end_date",
            "status",
            "comment",
        ]


class PrescriptionWriteSerializer(serializers.ModelSerializer):
    patient_id = serializers.PrimaryKeyRelatedField(
        source="patient",
        queryset=Patient.objects.all(),
        write_only=True,
        error_messages={
            "required": "patient is required",
            "does_not_exist": "patient does not exist",
            "incorrect_type": "patient must be a valid integer",
        },
    )
    medication_id = serializers.PrimaryKeyRelatedField(
        source="medication",
        queryset=Medication.objects.all(),
        write_only=True,
        error_messages={
            "required": "medication is required",
            "does_not_exist": "medication does not exist",
            "incorrect_type": "medication must be a valid integer",
        },
    )
    status = serializers.ChoiceField(
        choices=Prescription.Status.choices,
        error_messages={
            "required": "status is required",
            "invalid_choice": "invalid status",
        },
    )
    comment = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Prescription
        fields = [
            "id",
            "patient_id",
            "medication_id",
            "start_date",
            "end_date",
            "status",
            "comment",
        ]
        read_only_fields = ["id"]
        extra_kwargs = {
            "start_date": {"error_messages": {"required": "start_date is required"}},
            "end_date": {"error_messages": {"required": "end_date is required"}},
        }

    def validate(self, attrs):
        start_date = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end_date = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError(
                {"end_date": "end_date must be greater than or equal to start_date"}
            )
        return attrs

    def create(self, validated_data):
        instance = Prescription(**validated_data)
        return self._save_instance(instance)

    def update(self, instance, validated_data):
        for field, value in validated_data.items():
            setattr(instance, field, value)
        return self._save_instance(instance)

    def _save_instance(self, instance):
        try:
            instance.save()
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.message_dict) from exc
        return instance
