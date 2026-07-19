import type { CategoryRepository } from "../../ports/content.repository";

import type { Category } from "../../../domain/content/content";

import { ManageCategoriesUseCase } from "./manage-categories.use-case";

class Categories implements CategoryRepository {
  values: Category[] = [];

  list(filter: { studyLanguage?: string } = {}) {
    return Promise.resolve(
      this.values.filter(
        (value) =>
          !filter.studyLanguage || value.studyLanguage === filter.studyLanguage,
      ),
    );
  }

  findById(id: string) {
    return Promise.resolve(
      this.values.find((value) => value.id === id) ?? null,
    );
  }

  findByIds(ids: string[]) {
    return Promise.resolve(
      this.values.filter((value) => ids.includes(value.id)),
    );
  }

  save(value: Category) {
    this.values = [
      ...this.values.filter((item) => item.id !== value.id),
      value,
    ];

    return Promise.resolve(value);
  }
}

describe("ManageCategoriesUseCase", () => {
  it("returns a conflict for duplicate language and slug", async () => {
    const repository = new Categories();
    const useCase = new ManageCategoriesUseCase(repository);
    await useCase.create({
      studyLanguage: "de",
      name: "Accusative",
      slug: "accusative",
    });
    await expect(
      useCase.create({
        studyLanguage: "de",
        name: "Again",
        slug: "accusative",
      }),
    ).rejects.toMatchObject({ status: 409 });
  });
});
