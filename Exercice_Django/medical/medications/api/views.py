from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import viewsets

from medical.medications.api.filters import MedicationFilter
from medical.medications.api.serializers import MedicationSerializer
from medical.medications.domain.models import Medication


class MedicationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = MedicationSerializer
    queryset = Medication.objects.all()
    filter_backends = [DjangoFilterBackend]
    filterset_class = MedicationFilter
