from importlib import import_module
from typing import cast

from django.apps import AppConfig
from django.apps.registry import Apps


class MedicalConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "medical"

    def import_models(self) -> None:
        if self.apps is None:
            raise RuntimeError("App registry is not initialized")

        registry = cast(Apps, self.apps)
        self.models = registry.all_models[self.label]

        imported_modules = [
            import_module("medical.patients.domain.models"),
            import_module("medical.medications.domain.models"),
            import_module("medical.prescriptions.domain.models"),
        ]
        self.models_module = imported_modules[0]
