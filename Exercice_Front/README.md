# Exercice Front-End

## Stack

- React 18
- TypeScript
- React Router
- TanStack Query
- React Hook Form
- Vite

## Run

From `Exercice_Front`:

```bash
npm install
npm run dev
```

The Vite dev server runs on `http://127.0.0.1:5173`.

## Test and quality commands

From `Exercice_Front`:

```bash
npm run lint
npm run typecheck
npm run build
npm run test
npm run test:coverage
npm run e2e
```

Useful variants:

```bash
npm run lint:fix
npm run test:watch
npm run e2e:headed
npm run e2e:report
```

Coverage is enforced on application source only and excludes bootstrap glue such as:

- `src/main.tsx`
- `src/vite-env.d.ts`
- `src/app/App.tsx`
- `src/app/router.tsx`
- type-only modules such as app `ports.ts` and shared API/type declarations

The current thresholds are:

- lines: `92`
- statements: `92`
- functions: `92`
- branches: `90`

The current test stack is:

- ESLint
- Vitest
- React Testing Library
- MSW
- Playwright

## Playwright setup

Playwright is installed as a project dependency. On a new machine, install the browser once:

```bash
npx playwright install chromium
```

The Playwright suite is intentionally **mocked frontend-only**:

- it does not require Django to be running
- it intercepts `/`, `/Patient`, `/Medication`, and `/Prescription`
- it uses the real frontend contract and backend payload shapes

This keeps E2E deterministic and fast while still validating the real user flows.

## Backend dependency

The frontend expects the Django API to run on `http://127.0.0.1:8000`.

From `Exercice_Django`:

```bash
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

The Vite config proxies these backend routes in development:

- `/Patient`
- `/Medication`
- `/Prescription`
- `/health`
- `/api/*`

## Routes

- `/`
- `/patients`
- `/medications`
- `/prescriptions`

## Frontend behavior

- Patients page is exploration-focused and search-first.
- Medications page is exploration-focused and search-first.
- Prescriptions page is the main workspace.
- Prescription filters use only real backend params:
  - `patient`
  - `medication`
  - `status`
  - `start_date_gte`
  - `start_date_lte`
  - `end_date_gte`
  - `end_date_lte`
- Relation fields use async pickers instead of preloaded selects.
- Patient picker merges `last_name` and `first_name` searches.
- Medication picker merges `code` and `label` searches.
- Dates are formatted for humans in the UI instead of showing raw API values.
- Status values are presented as user-facing labels such as `Valid`, `Pending`, `Removed`, and `Active`.

## Frontend architecture

The frontend uses a pragmatic feature-first structure:

- `features/*/domain`
  - presenters and UI-friendly formatting rules
- `features/*/application`
  - hooks and ports used by the pages/components
- `features/*/infrastructure`
  - HTTP gateways talking to the Django API
- `components/ui`
  - shared presentational building blocks
- `shared`
  - cross-feature formatting and shared UI types

This keeps React components focused on interaction and rendering, while API access and value formatting stay outside the view layer.

## Validation

```bash
npm run lint
npm run typecheck
npm run build
npm run test
npm run test:coverage
npm run e2e
```

## Ignored local artifacts

The project ignores local agent/browser tooling artifacts so they are not accidentally committed:

- `.agents/`
- `skills-lock.json`
- `coverage/`
- `playwright-report/`
- `test-results/`
- `.playwright/`
- repo root `.playwright-cli/`

## Explicit limitations

- No fake global sorting UI is exposed because backend ordering is not reliable here.
- No fake global free-text search is exposed because the backend does not provide one.
- No pagination UI is exposed because the backend returns plain arrays without pagination metadata.
- No extra business fields such as dosage are invented in the form.
