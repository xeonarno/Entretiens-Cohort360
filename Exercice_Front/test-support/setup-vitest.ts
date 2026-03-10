import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { createHandlers, server } from "./msw-server";

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
  server.resetHandlers(...createHandlers());
  vi.stubGlobal("scrollTo", vi.fn());
});

afterEach(() => {
  cleanup();
  server.resetHandlers(...createHandlers());
});

afterAll(() => {
  server.close();
});
