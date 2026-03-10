import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { renderWithProviders } from "../../../test-support/render";
import { AsyncOptionPicker } from "./AsyncOptionPicker";

describe("AsyncOptionPicker", () => {
  it("searches, selects, and clears an option", async () => {
    const onChange = vi.fn();
    const loadOptions = vi.fn().mockResolvedValue([
      { id: 1, label: "Andre Antoine", description: "14 Feb 1980" },
    ]);
    const user = userEvent.setup();

    renderWithProviders(
      <AsyncOptionPicker
        queryKeyPrefix="patient-search"
        label="Patient"
        placeholder="Search patient"
        value={null}
        onChange={onChange}
        loadOptions={loadOptions}
      />,
    );

    const input = screen.getByPlaceholderText("Search patient");
    await user.click(input);
    expect(screen.getByText("Type at least 2 characters to search.")).toBeInTheDocument();

    await user.type(input, "an");

    await waitFor(() => expect(loadOptions).toHaveBeenCalledWith("an"));
    await user.click(screen.getByRole("button", { name: /Andre Antoine/i }));

    expect(onChange).toHaveBeenCalledWith({
      id: 1,
      label: "Andre Antoine",
      description: "14 Feb 1980",
    });

    await user.click(screen.getByRole("button", { name: "Clear Patient" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("shows API search errors and field errors", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AsyncOptionPicker
        queryKeyPrefix="medication-search"
        label="Medication"
        placeholder="Search medication"
        value={null}
        onChange={vi.fn()}
        loadOptions={vi.fn().mockRejectedValue(new Error("boom"))}
        error="medication is required"
      />,
    );

    await user.click(screen.getByPlaceholderText("Search medication"));
    await user.type(screen.getByPlaceholderText("Search medication"), "pa");

    await waitFor(() =>
      expect(screen.getByText("Search failed. Try again.")).toBeInTheDocument(),
    );
    expect(screen.getByText("medication is required")).toBeInTheDocument();
  });
});
