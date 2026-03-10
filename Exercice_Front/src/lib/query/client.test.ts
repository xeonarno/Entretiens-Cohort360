import { describe, expect, it } from "vitest";

import { queryClient } from "./client";

describe("queryClient", () => {
  it("uses the intended default query and mutation policies", () => {
    expect(queryClient.getDefaultOptions().queries).toEqual(
      expect.objectContaining({
        staleTime: 15_000,
        refetchOnWindowFocus: false,
        retry: 1,
      }),
    );
    expect(queryClient.getDefaultOptions().mutations).toEqual(
      expect.objectContaining({
        retry: 0,
      }),
    );
  });
});
