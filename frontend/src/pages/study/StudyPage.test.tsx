import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import type { StudySession } from "../../api/types";
import { StudyPage } from "./StudyPage";

const session: StudySession = {
  id: "session",
  collectionId: "collection",
  nextExercise: {
    id: "exercise",
    type: "fill_in_blank",
    level: 2,
    content: { prompt: { kind: "text", text: "Ich sehe ___." }, hints: [] },
  },
};

function renderPage(value = session) {
  return render(
    <MemoryRouter
      initialEntries={[
        { pathname: "/study/session", state: { session: value } },
      ]}
    >
      <Routes>
        <Route
          path="/study/:id"
          element={<StudyPage />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("StudyPage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("keeps feedback hidden, submits with Enter, and gates continuation", async () => {
    const fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          attemptId: "a",
          exerciseId: "exercise",
          submittedAnswer: "wrong",
          result: "incorrect",
          feedback: {
            canonicalAnswer: "ihn",
            translation: "Eu o vejo.",
            explanation: "ihn é acusativo.",
          },
          reviewState: {},
        }),
    });

    vi.stubGlobal("fetch", fetch);
    renderPage();

    expect(screen.queryByText("ihn")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Continue" }),
    ).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Your answer"), "wrong{Enter}");
    expect(await screen.findByText(/Correct answer:/)).toHaveTextContent("ihn");
    expect(screen.getByText("Eu o vejo.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Check" })).toBeDisabled();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("shows positive feedback without exposing it early", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () =>
          Promise.resolve({
            attemptId: "a",
            exerciseId: "exercise",
            submittedAnswer: "ihn",
            result: "correct",
            feedback: {
              canonicalAnswer: "ihn",
              translation: "Eu o vejo.",
              explanation: "Explicação.",
            },
            reviewState: {},
          }),
      }),
    );

    renderPage();

    await userEvent.type(screen.getByLabelText("Your answer"), "ihn");
    await userEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(await screen.findByText("Correct! ✓")).toBeInTheDocument();
    expect(screen.queryByText(/Correct answer:/)).not.toBeInTheDocument();
  });

  it("renders a useful empty-session message", () => {
    renderPage({ ...session, nextExercise: null });

    expect(screen.getByText("You’re caught up")).toBeInTheDocument();
  });
});
