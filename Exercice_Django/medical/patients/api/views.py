from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import viewsets

from medical.patients.api.filters import PatientFilter
from medical.patients.api.serializers import PatientSerializer
from medical.patients.domain.models import Patient


class PatientViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = PatientSerializer
    queryset = Patient.objects.all()
    filter_backends = [DjangoFilterBackend]
    filterset_class = PatientFilter
