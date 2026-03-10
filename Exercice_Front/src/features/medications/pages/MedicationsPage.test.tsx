import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "../../../../test-support/render";
import { server } from "../../../../test-support/msw-server";
import { MedicationsPage } from "./MedicationsPage";

describe("MedicationsPage", () => {
  it("shows an empty pre-search state", () => {
    renderWithProviders(<MedicationsPage />, { route: "/medications" });
    expect(screen.getByText("Search before loading")).toBeInTheDocument();
  });

  it("searches and renders medication results", async () => {
    const user = userEvent.setup();
    renderWithProviders(<MedicationsPage />, { route: "/medications" });

    await user.type(screen.getByPlaceholderText("Type a code or label"), "MED");

    await screen.findByText("3 result(s)");
    expect(within(screen.getByRole("table")).getAllByText("Active")).toHaveLength(2);
  });

  it("filters by medication status", async () => {
    const user = userEvent.setup();
    renderWithProviders(<MedicationsPage />, { route: "/medications" });

    await user.selectOptions(screen.getByLabelText("Status"), "suppr");
    await screen.findByText("1 result(s)");
    expect(within(screen.getByRole("table")).getByText("Removed")).toBeInTheDocument();
  });

  it("renders an empty state when no medication matches", async () => {
    const user = userEvent.setup();
    renderWithProviders(<MedicationsPage />, { route: "/medications" });

    await user.type(screen.getByPlaceholderText("Type a code or label"), "zzz");
    await screen.findByText("No medication found");
  });

  it("renders an error state when search fails", async () => {
    server.use(http.get("/Medication", () => new HttpResponse(null, { status: 500 })));
    const user = userEvent.setup();
    renderWithProviders(<MedicationsPage />, { route: "/medications" });

    await user.type(screen.getByPlaceholderText("Type a code or label"), "MED");
    await screen.findByText("Medication search failed");
  });

  it("retries medication search after an error", async () => {
    let attempts = 0;
    server.use(
      http.get("/Medication", ({ request }) => {
        attempts += 1;
        if (attempts === 1) {
          return new HttpResponse(null, { status: 500 });
        }

        const url = new URL(request.url);
        const query = url.searchParams.get("code") ?? "";
        return HttpResponse.json(
          query === "MED"
            ? [
                {
                  id: 10,
                  code: "MED100",
                  label: "Loratadine 10 mg",
                  status: "actif",
                },
                {
                  id: 11,
                  code: "MED101",
                  label: "Paracetamol 500 mg",
                  status: "actif",
                },
                {
                  id: 12,
                  code: "MED102",
                  label: "Ibuprofen 200 mg",
                  status: "suppr",
                },
              ]
            : [],
        );
      }),
    );

    const user = userEvent.setup();
    renderWithProviders(<MedicationsPage />, { route: "/medications" });

    fireEvent.change(screen.getByPlaceholderText("Type a code or label"), {
      target: { value: "MED" },
    });
    await screen.findByText("Medication search failed");

    await user.click(screen.getByRole("button", { name: "Retry" }));
    await screen.findByText("3 result(s)");
  });
});
