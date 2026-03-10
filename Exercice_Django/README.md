# Exercice Django - Medical API

## Overview

This folder contains the Django + Django REST Framework backend for the technical exercise.

The API now exposes three resources:

- `Patient`
- `Medication`
- `Prescription`

The backend also includes:

- combined filtering with `django-filter`
- OpenAPI schema generation with `drf-spectacular`
- demo data generation
- an automated test suite

## Tech Stack

- Python `3.10+`
- Django `4.2+`
- Django REST Framework
- `django-filter`
- `drf-spectacular`

Install dependencies from [requirements.txt](./requirements.txt).

## Setup

Run all commands from [Exercice_Django](./Exercice_Django).

### 1. Create a virtual environment

Windows PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

Linux / macOS:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 2. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 3. Apply migrations

```bash
python manage.py migrate
```

### 4. Load demo data

Default demo dataset:

```bash
python manage.py seed_demo
```

Custom dataset:

```bash
python manage.py seed_demo --patients 20 --medications 10 --prescriptions 30
```

### 5. Start the development server

```bash
python manage.py runserver
```

The API is then available at `http://127.0.0.1:8000`.

## Usage

Important:

- routes do not use trailing slashes
- the project keeps the original route style: `/Patient`, `/Medication`, `/Prescription`

### Entry points

- `GET /` returns a small API status payload with useful links
- `GET /health` returns `{"status": "ok"}`

### Main endpoints

- `GET /Patient`
- `GET /Medication`
- `GET /Prescription`
- `GET /Prescription/{id}`
- `POST /Prescription`
- `PUT /Prescription/{id}`
- `PATCH /Prescription/{id}`

### OpenAPI and UI

- `GET /api/schema/`
- `GET /api/docs/`
- `GET /api/redoc/`

### Filter examples

Patients:

```bash
curl -s "http://127.0.0.1:8000/Patient?nom=Martin"
curl -s "http://127.0.0.1:8000/Patient?last_name=Martin"
curl -s "http://127.0.0.1:8000/Patient?birth_date=1980-05-20"
```

Medications:

```bash
curl -s "http://127.0.0.1:8000/Medication?status=actif"
curl -s "http://127.0.0.1:8000/Medication?code=PARA"
```

Prescriptions:

```bash
curl -s "http://127.0.0.1:8000/Prescription"
curl -s "http://127.0.0.1:8000/Prescription?patient=1&status=valide"
curl -s "http://127.0.0.1:8000/Prescription?start_date_gte=2026-03-01&end_date_lte=2026-03-31"
```

### Create a prescription

```bash
curl -X POST "http://127.0.0.1:8000/Prescription" ^
  -H "Content-Type: application/json" ^
  -d "{\"patient_id\":1,\"medication_id\":2,\"start_date\":\"2026-03-10\",\"end_date\":\"2026-03-20\",\"status\":\"valide\",\"comment\":\"Take after breakfast.\"}"
```

### Partially update a prescription

```bash
curl -X PATCH "http://127.0.0.1:8000/Prescription/1" ^
  -H "Content-Type: application/json" ^
  -d "{\"end_date\":\"2026-03-25\",\"comment\":\"Updated follow-up.\"}"
```

## Test Commands

### Run the full test suite

```bash
python manage.py test
```

### Run Django system checks

```bash
python manage.py check
```

### Run one test module

```bash
python manage.py test medical.tests.test_prescription_api
```

### Run one test class

```bash
python manage.py test medical.tests.test_prescription_api.PrescriptionApiTests
```

### Run one test method

```bash
python manage.py test medical.tests.test_prescription_api.PrescriptionApiTests.test_prescription_create_succeeds_with_valid_payload
```

## Recommended Daily Commands

Initial setup:

```bash
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py test
python manage.py runserver
```

Regular development loop:

```bash
python manage.py check
python manage.py test
python manage.py runserver
```

## Exercise Scope

The detailed product requirement for the prescription feature is described in [Issue-Prescriptions-001.md](./Issue-Prescriptions-001.md).

Key business rules already implemented:

- a prescription is linked to one patient and one medication
- `end_date` must be greater than or equal to `start_date`
- valid prescription statuses are `valide`, `en_attente`, and `suppr`
- `suppr` is a business status, not a physical delete

## Quick Validation

After setup, these checks should work:

```bash
python manage.py check
python manage.py test
python manage.py runserver
```

Then open:

- `http://127.0.0.1:8000/`
- `http://127.0.0.1:8000/health`
- `http://127.0.0.1:8000/Patient`
- `http://127.0.0.1:8000/Medication`
- `http://127.0.0.1:8000/Prescription`
- `http://127.0.0.1:8000/api/docs/`
