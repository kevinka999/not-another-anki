import type { ExerciseRepository } from "../../ports/content.repository";

import type { Exercise } from "../../../domain/content/content";

import { ListPublishedExercisesUseCase } from "./list-published-exercises.use-case";

describe("ListPublishedExercisesUseCase", () => {
  it("always scopes learner queries to published fill-in-the-blank content", async () => {
    const list = jest
      .fn<Promise<Exercise[]>, [unknown]>()
      .mockResolvedValue([]);
    const repository = {
      list,
      findById: jest.fn(),
      save: jest.fn(),
    } as unknown as ExerciseRepository;
    await new ListPublishedExercisesUseCase(repository).list(
      "collection",
      "category",
    );
    expect(list).toHaveBeenCalledWith({
      collectionId: "collection",
      categoryId: "category",
      status: "published",
      type: "fill_in_blank",
    });
  });
});
