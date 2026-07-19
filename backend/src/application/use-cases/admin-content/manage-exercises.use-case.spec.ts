import type {
  CategoryRepository,
  CollectionRepository,
  ExerciseRepository,
} from "../../ports/content.repository";

import type { Exercise } from "../../../domain/content/content";

import { ManageExercisesUseCase } from "./manage-exercises.use-case";

const exercise: Exercise = {
  id: "e",
  studyLanguage: "de",
  collectionId: "c",
  categoryIds: ["k"],
  type: "fill_in_blank",
  level: 1,
  status: "draft",
  content: {
    prompt: { kind: "text", text: "___", blankCount: 1 },
    answer: { canonical: "ich", comparison: "exact" },
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("ManageExercisesUseCase", () => {
  it("validates the combined partial edit before publication", async () => {
    const exercises = {
      findById: () => Promise.resolve(exercise),
      save: (value: Exercise) => Promise.resolve(value),
      list: () => Promise.resolve([]),
    } as ExerciseRepository;
    const collections = {
      findById: () =>
        Promise.resolve({
          id: "c",
          studyLanguage: "de",
          name: "C",
          status: "published",
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      list: () => Promise.resolve([]),
      save: jest.fn(),
    } as CollectionRepository;
    const categories = {
      findByIds: () =>
        Promise.resolve([
          {
            id: "k",
            studyLanguage: "de",
            name: "K",
            slug: "k",
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ]),
      findById: jest.fn(),
      list: jest.fn(),
      save: jest.fn(),
    } as unknown as CategoryRepository;
    await expect(
      new ManageExercisesUseCase(exercises, collections, categories).update(
        "e",
        {
          status: "published",
        },
      ),
    ).rejects.toMatchObject({ status: 422 });
  });
});
