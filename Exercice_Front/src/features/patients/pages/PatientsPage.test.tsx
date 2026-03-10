import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { renderWithProviders } from "../../../../test-support/render";
import { server } from "../../../../test-support/msw-server";
import { PatientsPage } from "./PatientsPage";

describe("PatientsPage", () => {
  it("shows an empty pre-search state", () => {
    renderWithProviders(<PatientsPage />, { route: "/patients" });
    expect(screen.getByText("Start with a focused search")).toBeInTheDocument();
  });

  it("searches and renders patient results", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PatientsPage />, { route: "/patients" });

    await user.type(screen.getByPlaceholderText("Type a last or first name"), "an");

    await screen.findByText("2 result(s)");
    expect(screen.getByText("Andre")).toBeInTheDocument();
    expect(screen.getByText("14 Feb 1980")).toBeInTheDocument();
  });

  it("renders an empty result state when nothing matches", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PatientsPage />, { route: "/patients" });

    await user.type(screen.getByPlaceholderText("Type a last or first name"), "zz");

    await screen.findByText("No patient found");
  });

  it("searches by birth date only", async () => {
    renderWithProviders(<PatientsPage />, { route: "/patients" });

    fireEvent.change(screen.getByLabelText("Birth date"), {
      target: { value: "1980-02-14" },
    });

    await screen.findByText("1 result(s)");
    expect(screen.getByText("Andre")).toBeInTheDocument();
  });

  it("renders an error state when search fails", async () => {
    server.use(http.get("/Patient", () => new HttpResponse(null, { status: 500 })));
    const user = userEvent.setup();
    renderWithProviders(<PatientsPage />, { route: "/patients" });

    await user.type(screen.getByPlaceholderText("Type a last or first name"), "an");
    await screen.findByText("Patient search failed");
  });

  it("retries the search after an error", async () => {
    let attempts = 0;
    server.use(
      http.get("/Patient", ({ request }) => {
        attempts += 1;
        if (attempts === 1) {
          return new HttpResponse(null, { status: 500 });
        }

        const url = new URL(request.url);
        const query = url.searchParams.get("last_name") ?? "";
        return HttpResponse.json(
          query === "an"
            ? [
                {
                  id: 1,
                  last_name: "Antoine",
                  first_name: "Andre",
                  birth_date: "1980-02-14",
                },
                {
                  id: 2,
                  last_name: "Martin",
                  first_name: "Anne",
                  birth_date: "1975-09-01",
                },
              ]
            : [],
        );
      }),
    );

    const user = userEvent.setup();
    renderWithProviders(<PatientsPage />, { route: "/patients" });

    await user.type(screen.getByPlaceholderText("Type a last or first name"), "an");
    await screen.findByText("Patient search failed");

    await user.click(screen.getByRole("button", { name: "Retry" }));
    await screen.findByText("2 result(s)");
  });
});
