import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { server } from "../../../test-support/msw-server";
import { renderWithProviders } from "../../../test-support/render";
import { HomePage } from "./HomePage";

describe("HomePage", () => {
  it("renders the route cards on backend success", async () => {
    renderWithProviders(<HomePage />);

    expect(screen.getByText("Contacting backend")).toBeInTheDocument();
    await screen.findByRole("link", { name: "Open Prescriptions" });

    expect(screen.getByText("Known backend limits")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Patients" })).toHaveAttribute(
      "href",
      "/patients",
    );
  });

  it("renders an error state when the backend root fails", async () => {
    server.use(http.get("/", () => new HttpResponse(null, { status: 500 })));
    renderWithProviders(<HomePage />);

    await screen.findByText("Backend entrypoint unavailable");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("retries after an error", async () => {
    let attempts = 0;
    server.use(
      http.get("/", () => {
        attempts += 1;
        if (attempts === 1) {
          return new HttpResponse(null, { status: 500 });
        }
        return HttpResponse.json({
          status: "ok",
          name: "Medical API",
          health: "/health",
          schema: "/api/schema/",
          docs: "/api/docs/",
          redoc: "/api/redoc/",
          resources: {
            patients: "/Patient",
            medications: "/Medication",
            prescriptions: "/Prescription",
          },
        });
      }),
    );

    const user = userEvent.setup();
    renderWithProviders(<HomePage />);

    await screen.findByText("Backend entrypoint unavailable");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Open Prescriptions" })).toBeInTheDocument(),
    );
  });
});
