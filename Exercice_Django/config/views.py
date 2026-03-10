from django.http import JsonResponse
from django.urls import reverse


def api_root(request):
    return JsonResponse(
        {
            "name": "Medical API",
            "status": "ok",
            "health": reverse("api-health"),
            "schema": reverse("api-schema"),
            "docs": reverse("api-docs"),
            "redoc": reverse("api-redoc"),
            "resources": {
                "patients": "/Patient",
                "medications": "/Medication",
                "prescriptions": "/Prescription",
            },
        }
    )


def api_health(request):
    return JsonResponse({"status": "ok"})
