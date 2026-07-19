import { validateCategory, validateExercise, type Exercise } from "./content";

const exercise: Exercise = {
  id: "exercise-1",
  studyLanguage: "de",
  collectionId: "collection-1",
  categoryIds: [],
  type: "fill_in_blank",
  level: 1,
  status: "draft",
  content: {
    prompt: { kind: "text", text: "Ich bin ___.", blankCount: 1 },
    answer: { canonical: "hier", comparison: "case_insensitive_trimmed" },
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("content validation", () => {
  it("rejects invalid category slugs", () =>
    expect(() =>
      validateCategory({
        id: "x",
        studyLanguage: "de",
        name: "Name",
        slug: "Not valid",
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ).toThrow());
  it("requires feedback before publication", () =>
    expect(() =>
      validateExercise({ ...exercise, status: "published" }),
    ).toThrow(/translation/));
  it("accepts the MVP fill-in-the-blank envelope", () =>
    expect(() => validateExercise(exercise)).not.toThrow());
  it("retains future exercise types while rejecting unsupported behavior", () =>
    expect(() => validateExercise({ ...exercise, type: "matching" })).toThrow(
      /Only fill_in_blank/,
    ));
});
