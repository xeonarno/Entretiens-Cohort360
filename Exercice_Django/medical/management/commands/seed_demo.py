from django.core.management.base import BaseCommand

from medical.seeds.demo_data import seed_demo_data


class Command(BaseCommand):
    help = "Seed the database with demo Patients, Medications, and Prescriptions"

    def add_arguments(self, parser):
        parser.add_argument("--patients", type=int, default=10)
        parser.add_argument("--medications", type=int, default=5)
        parser.add_argument("--prescriptions", type=int, default=30)

    def handle(self, *args, **options):
        patients, medications, prescriptions = seed_demo_data(
            patient_total=options["patients"],
            medication_total=options["medications"],
            prescription_total=options["prescriptions"],
        )

        self.stdout.write(
            self.style.SUCCESS(
                (
                    f"Created {len(patients)} patients, {len(medications)} medications, "
                    f"and {len(prescriptions)} prescriptions."
                )
            )
        )
