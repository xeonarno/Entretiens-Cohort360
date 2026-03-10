from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status, viewsets
from rest_framework.response import Response

from medical.prescriptions.api.filters import PrescriptionFilter
from medical.prescriptions.api.schema import prescription_viewset_schema
from medical.prescriptions.api.serializers import PrescriptionReadSerializer, PrescriptionWriteSerializer
from medical.prescriptions.domain.models import Prescription


@prescription_viewset_schema
class PrescriptionViewSet(viewsets.ModelViewSet):
    queryset = Prescription.objects.select_related("patient", "medication").all()
    serializer_class = PrescriptionReadSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_class = PrescriptionFilter
    http_method_names = ["get", "post", "put", "patch", "head", "options"]

    def create(self, request, *args, **kwargs):
        serializer = PrescriptionWriteSerializer(
            data=request.data,
            context=self.get_serializer_context(),
        )
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        headers = self.get_success_headers(serializer.data)
        response_serializer = PrescriptionReadSerializer(
            serializer.instance,
            context=self.get_serializer_context(),
        )
        return Response(response_serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = PrescriptionWriteSerializer(
            instance,
            data=request.data,
            partial=partial,
            context=self.get_serializer_context(),
        )
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        response_serializer = PrescriptionReadSerializer(
            serializer.instance,
            context=self.get_serializer_context(),
        )
        return Response(response_serializer.data, status=status.HTTP_200_OK)
