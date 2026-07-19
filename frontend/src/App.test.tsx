import { render, screen } from "@testing-library/react";

import { App } from "./App";

describe("application shell", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ status: "ok" }),
      }),
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it("keeps authoring controls out of ordinary learner navigation", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve([
          {
            id: "de",
            studyLanguage: "de",
            name: "German",
            status: "published",
          },
        ]),
    } as Response);

    render(<App />);

    expect(
      await screen.findByRole("heading", { name: /German collections/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /admin/i }),
    ).not.toBeInTheDocument();
  });
});
