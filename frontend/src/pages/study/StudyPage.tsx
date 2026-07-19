import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { ApiError, api } from "../../api/client";
import type { AttemptResponse, StudySession } from "../../api/types";
import { EmptyState, ErrorState } from "../../components/atoms/AsyncState";
import { Button } from "../../components/atoms/Button";

export function StudyPage() {
  const navigate = useNavigate();
  const initial = (useLocation().state as { session?: StudySession } | null)
    ?.session;

  const [session, setSession] = useState(initial);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<AttemptResponse | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
  }, [session?.nextExercise?.id]);

  if (!session) {
    return (
      <ErrorState message="This session is no longer available. Start a new practice session." />
    );
  }

  if (!session.nextExercise) {
    return (
      <div>
        <EmptyState
          title="You’re caught up"
          message="No eligible exercise is available right now."
        />
        <Button
          className="mt-5 w-full"
          onClick={() => navigate(`/collections/${session.collectionId}`)}
        >
          Back to collection
        </Button>
      </div>
    );
  }

  const exercise = session.nextExercise;

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    if (pending || feedback || !answer) {
      return;
    }

    setPending(true);
    setError("");

    try {
      setFeedback(
        await api<AttemptResponse>(
          `/study-sessions/${session.id}/exercises/${exercise.id}/attempts`,
          { method: "POST", body: JSON.stringify({ submittedAnswer: answer }) },
        ),
      );
    } catch (value) {
      const apiError = value as ApiError;

      setError(
        apiError.code === "EXERCISE_ALREADY_ANSWERED"
          ? "This exercise was already answered. Start a fresh session to continue safely."
          : value instanceof Error
            ? value.message
            : "Could not check the answer",
      );
    } finally {
      setPending(false);
    }
  };

  const next = async () => {
    if (!feedback || pending) {
      return;
    }

    setPending(true);
    setError("");

    try {
      const updated = await api<StudySession>(
        `/study-sessions/${session.id}/continue`,
        {
          method: "POST",
        },
      );

      setSession(updated);
      setAnswer("");
      setFeedback(null);
    } catch (value) {
      setError(value instanceof Error ? value.message : "Could not continue");
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <p className="text-sm font-bold uppercase tracking-widest text-accent">
        Level {exercise.level}
      </p>
      <h1 className="mt-4 text-3xl font-black leading-tight">
        {exercise.content.prompt.text}
      </h1>
      {exercise.content.hints.length > 0 && (
        <p className="mt-3 text-muted">Hint: {exercise.content.hints[0]}</p>
      )}
      <form
        className="mt-8"
        onSubmit={(event) => void submit(event)}
      >
        <label
          className="font-semibold"
          htmlFor="answer"
        >
          Your answer
        </label>
        <input
          ref={input}
          id="answer"
          aria-describedby={error ? "answer-error" : undefined}
          className="mt-2 min-h-[var(--touch-target)] w-full rounded-2xl border-2 border-brand/20 bg-surface px-4 py-3 text-xl"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          disabled={pending || Boolean(feedback)}
          autoComplete="off"
        />
        <Button
          className="mt-4 w-full"
          type="submit"
          disabled={!answer || pending || Boolean(feedback)}
        >
          {pending && !feedback ? "Checking…" : "Check"}
        </Button>
      </form>
      {error && (
        <div
          id="answer-error"
          className="mt-4"
        >
          <ErrorState message={error} />
        </div>
      )}
      {feedback && (
        <section
          aria-live="polite"
          className={`mt-6 rounded-card border-2 p-5 ${feedback.result === "correct" ? "border-emerald-600 bg-emerald-50" : "border-danger bg-red-50"}`}
        >
          <h2 className="text-2xl font-black">
            {feedback.result === "correct" ? "Correct! ✓" : "Not quite."}
          </h2>
          {feedback.result === "incorrect" && (
            <p className="mt-2">
              Correct answer:{" "}
              <strong>{feedback.feedback.canonicalAnswer}</strong>
            </p>
          )}
          <h3 className="mt-5 font-bold">Translation</h3>
          <p>{feedback.feedback.translation}</p>
          <h3 className="mt-4 font-bold">Explanation</h3>
          <p>{feedback.feedback.explanation}</p>
          <Button
            className="mt-6 w-full"
            disabled={pending}
            onClick={() => void next()}
          >
            {pending ? "Loading…" : "Continue"}
          </Button>
        </section>
      )}
    </section>
  );
}
