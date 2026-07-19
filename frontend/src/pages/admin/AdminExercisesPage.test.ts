import { exerciseFilterPath, exerciseFormPayload } from "./AdminExercisesPage";

describe("exercise authoring mapping", () => {
  it("maps all fill-in-the-blank fields for create and edits", () => {
    const form = new FormData();

    form.set("collectionId", "collection");
    form.append("categoryIds", "pronouns");
    form.append("categoryIds", "accusative");
    form.set("level", "2");
    form.set("status", "published");
    form.set("prompt", "Ich sehe ___.");
    form.set("canonical", "ihn");
    form.set("alternatives", "Ihn, den");
    form.set("comparison", "case_insensitive_trimmed");
    form.set("translation", "Eu o vejo.");
    form.set("explanation", "Explicação");
    form.set("hints", "pronome, acusativo");
    expect(exerciseFormPayload(form)).toMatchObject({
      collectionId: "collection",
      categoryIds: ["pronouns", "accusative"],
      level: 2,
      status: "published",
      content: {
        answer: { canonical: "ihn", acceptedAlternatives: ["Ihn", "den"] },
        hints: ["pronome", "acusativo"],
      },
    });
  });

  it("includes only active list filters", () =>
    expect(
      exerciseFilterPath({
        collectionId: "c",
        categoryId: "",
        status: "draft",
        type: "fill_in_blank",
        level: "2",
      }),
    ).toBe(
      "/admin/exercises?collectionId=c&status=draft&type=fill_in_blank&level=2",
    ));
});
