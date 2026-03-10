import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "../../../../test-support/render";
import { server } from "../../../../test-support/msw-server";
import { PrescriptionsPage } from "./PrescriptionsPage";

describe("PrescriptionsPage", () => {
  it("renders the initial prescriptions table", async () => {
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions" });

    expect(screen.getByText("Loading prescriptions")).toBeInTheDocument();
    await screen.findByText("Result set");
    const table = screen.getByRole("table");
    expect(within(table).getAllByText("Valid")).toHaveLength(2);
    expect(within(table).getByText("10 Mar 2026")).toBeInTheDocument();
  });

  it("renders an empty state when filters return nothing", async () => {
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions?patient=999" });
    await screen.findByText("No prescriptions match the current query");
  });

  it("opens the creation drawer from the empty state action", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions?patient=999" });

    await screen.findByText("No prescriptions match the current query");
    await user.click(screen.getByRole("button", { name: "Create prescription" }));

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });

  it("renders an error state when the query fails", async () => {
    server.use(http.get("/Prescription", () => new HttpResponse(null, { status: 500 })));
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions" });
    await screen.findByText("Prescription query failed");
  });

  it("retries prescription loading after an error", async () => {
    let attempts = 0;
    server.use(
      http.get("/Prescription", () => {
        attempts += 1;
        if (attempts === 1) {
          return new HttpResponse(null, { status: 500 });
        }

        return HttpResponse.json([
          {
            id: 100,
            patient: {
              id: 1,
              first_name: "Andre",
              last_name: "Antoine",
              birth_date: "1980-02-14",
            },
            medication: {
              id: 10,
              code: "MED100",
              label: "Loratadine 10 mg",
              status: "actif",
            },
            start_date: "2026-03-10",
            end_date: "2026-03-20",
            status: "valide",
            comment: "Morning treatment",
          },
        ]);
      }),
    );

    const user = userEvent.setup();
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions" });

    await screen.findByText("Prescription query failed");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    await screen.findByText("Result set");
  });

  it("toggles a status filter from the table and clears it from the chip", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions" });

    await user.click((await screen.findAllByRole("button", { name: "Valid" }))[0]);
    await screen.findByRole("button", { name: /Status: Valid/i });

    await user.click(screen.getByRole("button", { name: /Status: Valid/i }));
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: /Status: Valid/i })).not.toBeInTheDocument(),
    );
  });

  it("toggles patient and medication filters from table cells", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions" });

    await user.click((await screen.findAllByRole("button", { name: "Andre Antoine" }))[0]);
    await screen.findByRole("button", { name: /Patient: Andre Antoine/i });

    await user.click((await screen.findAllByRole("button", { name: /MED100/i }))[0]);
    await screen.findByRole("button", { name: /Medication: Loratadine 10 mg/i });
  });

  it("applies async patient and medication pickers from the filters bar", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions" });

    await screen.findByText("Result set");

    await user.type(screen.getByLabelText("Patient"), "an");
    await user.click((await screen.findAllByRole("button", { name: /Andre Antoine/i })).at(-1)!);
    await screen.findByRole("button", { name: /Patient: Andre Antoine/i });

    await user.type(screen.getByLabelText("Medication"), "MED1");
    await user.click(
      (await screen.findAllByRole("button", { name: /Loratadine 10 mg/i })).at(-1)!,
    );
    await screen.findByRole("button", { name: /Medication: Loratadine 10 mg/i });
  });

  it("applies and clears date filters from the filter bar", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions" });

    await screen.findByText("Result set");

    fireEvent.change(screen.getByLabelText("Start date from"), {
      target: { value: "2026-03-12" },
    });
    await screen.findByRole("button", { name: /Start >= 12 Mar 2026/i });

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: /Start >= 12 Mar 2026/i })).not.toBeInTheDocument(),
    );
  });

  it("opens the creation drawer", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PrescriptionsPage />, { route: "/prescriptions" });

    await user.click(screen.getAllByRole("button", { name: "New prescription" })[0]);
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
  });
});
