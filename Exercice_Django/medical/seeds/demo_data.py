from datetime import date, timedelta
import random
import string

from medical.medications.domain.models import Medication
from medical.patients.domain.models import Patient
from medical.prescriptions.domain.models import Prescription


LAST_NAMES = [
    "Martin", "Bernard", "Thomas", "Petit", "Robert",
    "Richard", "Durand", "Dubois", "Moreau", "Laurent",
    "Michel", "Garcia", "David", "Bertrand", "Roux",
    "Vincent", "Fournier", "Morel", "Lefebvre", "Mercier",
    "Dupont", "Lambert", "Bonnet", "Francois", "Martinez",
    "Legrand", "Garnier", "Faure", "Andre", "Rousseau",
]

FIRST_NAMES = [
    "Jean", "Jeanne", "Marie", "Luc", "Lucie",
    "Paul", "Camille", "Pierre", "Sophie", "Emma",
    "Louis", "Louise", "Alice", "Gabriel", "Jules",
    "Lucas", "Hugo", "Arthur", "Adam", "Raphael",
]

MEDICATION_LABELS = [
    "Paracetamol", "Ibuprofen", "Amoxicillin", "Aspirin", "Omeprazole",
    "Metformin", "Loratadine", "Cetirizine", "Azithromycin", "Atorvastatin",
    "Simvastatin", "Lisinopril", "Amlodipine", "Metoprolol", "Sertraline",
]

PRESCRIPTION_COMMENTS = [
    "",
    "Take after breakfast.",
    "Take before bedtime.",
    "Monitor side effects weekly.",
    "Review dosage during next visit.",
]


def random_date(rng, start_year=1940, end_year=2025):
    start_dt = date(start_year, 1, 1)
    end_dt = date(end_year, 12, 31)
    days = (end_dt - start_dt).days
    return start_dt + timedelta(days=rng.randint(0, days))


def seed_demo_data(patient_total=10, medication_total=5, prescription_total=30):
    rng = random.Random(360)

    Prescription.objects.all().delete()
    Patient.objects.all().delete()
    Medication.objects.all().delete()

    patients = [
        Patient.objects.create(
            last_name=rng.choice(LAST_NAMES),
            first_name=rng.choice(FIRST_NAMES),
            birth_date=random_date(rng),
        )
        for _ in range(patient_total)
    ]

    medications = []
    strengths = [15, 20, 25, 50, 100, 200, 250, 500]
    units = ["mg", "g", "mcg"]
    for index in range(medication_total):
        code = f"MED{1000 + index}{rng.choice(string.ascii_uppercase)}"
        label = f"{rng.choice(MEDICATION_LABELS)} {rng.choice(strengths)}{rng.choice(units)}"
        medications.append(
            Medication.objects.create(
                code=code,
                label=label,
                status=Medication.STATUS_ACTIF if index % 4 else Medication.STATUS_SUPPR,
            )
        )

    if not patients or not medications or prescription_total <= 0:
        return patients, medications, []

    today = date.today()
    statuses = list(Prescription.Status.values)
    prescriptions = []
    for index in range(prescription_total):
        start_date = today + timedelta(days=(index % 21) - 10)
        end_date = start_date + timedelta(days=(index % 14) + 1)
        prescriptions.append(
            Prescription.objects.create(
                patient=patients[index % len(patients)],
                medication=medications[(index * 2) % len(medications)],
                start_date=start_date,
                end_date=end_date,
                status=statuses[index % len(statuses)],
                comment=PRESCRIPTION_COMMENTS[index % len(PRESCRIPTION_COMMENTS)],
            )
        )

    return patients, medications, prescriptions
