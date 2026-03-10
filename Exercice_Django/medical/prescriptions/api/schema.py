from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import (
    OpenApiExample,
    OpenApiParameter,
    OpenApiResponse,
    extend_schema,
    extend_schema_view,
)

from medical.prescriptions.api.serializers import PrescriptionReadSerializer, PrescriptionWriteSerializer


PRESCRIPTION_FILTER_PARAMETERS = [
    OpenApiParameter("patient", OpenApiTypes.INT, OpenApiParameter.QUERY, description="Filter by patient id"),
    OpenApiParameter(
        "medication",
        OpenApiTypes.INT,
        OpenApiParameter.QUERY,
        description="Filter by medication id",
    ),
    OpenApiParameter("status", OpenApiTypes.STR, OpenApiParameter.QUERY, description="Filter by status"),
    OpenApiParameter(
        "start_date_gte",
        OpenApiTypes.DATE,
        OpenApiParameter.QUERY,
        description="Filter prescriptions with start_date greater than or equal to this date",
    ),
    OpenApiParameter(
        "start_date_lte",
        OpenApiTypes.DATE,
        OpenApiParameter.QUERY,
        description="Filter prescriptions with start_date lower than or equal to this date",
    ),
    OpenApiParameter(
        "end_date_gte",
        OpenApiTypes.DATE,
        OpenApiParameter.QUERY,
        description="Filter prescriptions with end_date greater than or equal to this date",
    ),
    OpenApiParameter(
        "end_date_lte",
        OpenApiTypes.DATE,
        OpenApiParameter.QUERY,
        description="Filter prescriptions with end_date lower than or equal to this date",
    ),
]


prescription_viewset_schema = extend_schema_view(
    list=extend_schema(
        summary="List prescriptions",
        description="Retrieve prescriptions with combinable filters.",
        parameters=PRESCRIPTION_FILTER_PARAMETERS,
        responses={200: PrescriptionReadSerializer(many=True)},
    ),
    retrieve=extend_schema(
        summary="Retrieve a prescription",
        responses={200: PrescriptionReadSerializer, 404: OpenApiResponse(description="Prescription not found")},
    ),
    create=extend_schema(
        summary="Create a prescription",
        request=PrescriptionWriteSerializer,
        responses={201: PrescriptionReadSerializer, 400: OpenApiResponse(description="Validation error")},
        examples=[
            OpenApiExample(
                "Create prescription request",
                value={
                    "patient_id": 1,
                    "medication_id": 2,
                    "start_date": "2026-03-10",
                    "end_date": "2026-03-20",
                    "status": "valide",
                    "comment": "Take after breakfast.",
                },
                request_only=True,
            )
        ],
    ),
    update=extend_schema(
        summary="Replace a prescription",
        request=PrescriptionWriteSerializer,
        responses={200: PrescriptionReadSerializer, 400: OpenApiResponse(description="Validation error")},
    ),
    partial_update=extend_schema(
        summary="Partially update a prescription",
        request=PrescriptionWriteSerializer,
        responses={200: PrescriptionReadSerializer, 400: OpenApiResponse(description="Validation error")},
        examples=[
            OpenApiExample(
                "Patch prescription request",
                value={"end_date": "2026-03-25", "comment": "Updated follow-up instructions."},
                request_only=True,
            )
        ],
    ),
)
