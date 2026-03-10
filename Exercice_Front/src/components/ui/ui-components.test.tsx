import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { AppLayout } from "../layout/AppLayout";
import { Drawer } from "./Drawer";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";
import { LoadingState } from "./LoadingState";
import { StatusPill } from "./StatusPill";

describe("shared UI components", () => {
  it("renders empty, loading, error, and status states", () => {
    const retry = vi.fn();
    render(
      <>
        <EmptyState title="Nothing here" message="Try another filter" />
        <LoadingState title="Loading data" message="Please wait" />
        <ErrorState title="Boom" message="Something failed" onRetry={retry} />
        <StatusPill label="Valid" tone="success" interactive />
      </>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
    expect(screen.getByText("Loading data")).toBeInTheDocument();
    expect(screen.getByText("Boom")).toBeInTheDocument();
    expect(screen.getByText("Valid")).toHaveClass("status-pill--success");
    expect(screen.getByText("Valid")).toHaveClass("status-pill--interactive");
  });

  it("renders and closes the drawer", () => {
    const onClose = vi.fn();
    render(
      <Drawer open title="Create prescription" onClose={onClose} footer={<button>Save</button>}>
        <p>Drawer body</p>
      </Drawer>,
    );

    fireEvent.click(screen.getAllByRole("button", { name: "Close drawer" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "Close drawer" })[1]);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Drawer body")).toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("renders the layout with active navigation", () => {
    render(
      <MemoryRouter initialEntries={["/patients"]}>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route path="patients" element={<div>Patients page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Medical workspace" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Patients" })).toHaveClass("nav__link--active");
    expect(screen.getByText("Patients page")).toBeInTheDocument();
  });
});
