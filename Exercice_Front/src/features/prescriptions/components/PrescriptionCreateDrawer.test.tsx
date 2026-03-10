import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../../test-support/render";
import { server } from "../../../../test-support/msw-server";
import { PrescriptionCreateDrawer } from "./PrescriptionCreateDrawer";

describe("PrescriptionCreateDrawer", () => {
  it("renders human-readable status labels and closes", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithProviders(<PrescriptionCreateDrawer open onClose={onClose} />);

    expect(screen.getByRole("option", { name: "Valid" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Pending" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("creates a prescription successfully", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithProviders(<PrescriptionCreateDrawer open onClose={onClose} />);

    await user.type(screen.getByPlaceholderText("Search by last name or first name"), "an");
    await user.click(await screen.findByRole("button", { name: /Andre Antoine/i }));
    await user.type(screen.getByPlaceholderText("Search by code or label"), "MED1");
    await user.click(await screen.findByRole("button", { name: /Loratadine 10 mg/i }));
    await user.type(screen.getByLabelText("Start date"), "2026-05-01");
    await user.type(screen.getByLabelText("End date"), "2026-05-10");
    await user.type(screen.getByLabelText("Comment"), "Created from drawer");
    await user.click(screen.getByRole("button", { name: "Create prescription" }));

    await waitFor(() => expect(onClose).toHaveBeenCalledOnce());
  });

  it("renders backend validation errors", async () => {
    const user = userEvent.setup();
    renderWithProviders(<PrescriptionCreateDrawer open onClose={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Create prescription" }));

    expect(await screen.findByText("patient is required")).toBeInTheDocument();
    expect(screen.getByText("medication is required")).toBeInTheDocument();
  });

  it("maps backend field errors into the form", async () => {
    server.use(
      http.post(
        "/Prescription",
        () =>
          HttpResponse.json(
            {
              end_date: ["end_date must be greater than or equal to start_date"],
            },
            { status: 400 },
          ),
      ),
    );

    const user = userEvent.setup();
    renderWithProviders(<PrescriptionCreateDrawer open onClose={vi.fn()} />);

    await user.type(screen.getByPlaceholderText("Search by last name or first name"), "an");
    await user.click(await screen.findByRole("button", { name: /Andre Antoine/i }));
    await user.type(screen.getByPlaceholderText("Search by code or label"), "MED1");
    await user.click(await screen.findByRole("button", { name: /Loratadine 10 mg/i }));
    await user.type(screen.getByLabelText("Start date"), "2026-05-10");
    await user.type(screen.getByLabelText("End date"), "2026-05-01");
    await user.click(screen.getByRole("button", { name: "Create prescription" }));

    expect(
      await screen.findByText("end_date must be greater than or equal to start_date"),
    ).toBeInTheDocument();
  });

  it("renders a generic server error when validation mapping is not possible", async () => {
    server.use(http.post("/Prescription", () => new HttpResponse(null, { status: 500 })));
    const user = userEvent.setup();
    renderWithProviders(<PrescriptionCreateDrawer open onClose={vi.fn()} />);

    await user.type(screen.getByPlaceholderText("Search by last name or first name"), "an");
    await user.click(await screen.findByRole("button", { name: /Andre Antoine/i }));
    await user.type(screen.getByPlaceholderText("Search by code or label"), "MED1");
    await user.click(await screen.findByRole("button", { name: /Loratadine 10 mg/i }));
    await user.type(screen.getByLabelText("Start date"), "2026-05-01");
    await user.type(screen.getByLabelText("End date"), "2026-05-10");
    await user.click(screen.getByRole("button", { name: "Create prescription" }));

    expect(
      await screen.findByText(
        "The prescription could not be created. Check the backend connection.",
      ),
    ).toBeInTheDocument();
  });

  it("resets form values when the drawer close button is used", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    renderWithProviders(<PrescriptionCreateDrawer open onClose={onClose} />);

    await user.type(screen.getByLabelText("Comment"), "Temporary note");
    await user.type(screen.getByLabelText("Start date"), "2026-06-01");
    await user.click(screen.getAllByRole("button", { name: "Close drawer" })[0]);

    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.getByLabelText("Comment")).toHaveValue("");
    expect(screen.getByLabelText("Start date")).toHaveValue("");
  });
});
