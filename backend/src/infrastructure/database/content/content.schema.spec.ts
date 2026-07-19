import { CategorySchema, ExerciseSchema } from "./content.schema";

describe("content schemas", () => {
  it("enforces a unique category slug per language", () =>
    expect(CategorySchema.indexes()).toContainEqual([
      { studyLanguage: 1, slug: 1 },
      { unique: true, background: true },
    ]));
  it("indexes exercise selection", () =>
    expect(
      ExerciseSchema.indexes().some(
        ([fields]) =>
          fields.collectionId === 1 &&
          fields.status === 1 &&
          fields.level === 1,
      ),
    ).toBe(true));
});
