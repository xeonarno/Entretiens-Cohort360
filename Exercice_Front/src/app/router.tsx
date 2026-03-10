import { createBrowserRouter } from "react-router-dom";

import { AppLayout } from "../components/layout/AppLayout";
import { HomePage } from "../features/home/HomePage";
import { MedicationsPage } from "../features/medications/pages/MedicationsPage";
import { PatientsPage } from "../features/patients/pages/PatientsPage";
import { PrescriptionsPage } from "../features/prescriptions/pages/PrescriptionsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "patients", element: <PatientsPage /> },
      { path: "medications", element: <MedicationsPage /> },
      { path: "prescriptions", element: <PrescriptionsPage /> },
    ],
  },
]);
