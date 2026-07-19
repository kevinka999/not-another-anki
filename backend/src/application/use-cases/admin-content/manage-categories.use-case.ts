import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { randomUUID } from "node:crypto";

import {
  CATEGORY_REPOSITORY,
  type CategoryRepository,
} from "../../ports/content.repository";

import {
  validateCategory,
  type Category,
} from "../../../domain/content/content";

@Injectable()
export class ManageCategoriesUseCase {
  constructor(
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepository,
  ) {}

  list(filter: { studyLanguage?: string }): Promise<Category[]> {
    return this.categories.list(filter);
  }

  async create(
    input: { studyLanguage: string; name: string; slug: string },
    now = new Date(),
  ): Promise<Category> {
    if (
      (await this.categories.list({ studyLanguage: input.studyLanguage })).some(
        (item) => item.slug === input.slug,
      )
    ) {
      throw new ConflictException(
        "Category slug already exists for this language",
      );
    }

    const value: Category = {
      id: randomUUID(),
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    validateCategory(value);

    return this.categories.save(value);
  }

  async update(id: string, name: string, now = new Date()): Promise<Category> {
    const current = await this.categories.findById(id);

    if (!current) {
      throw new NotFoundException("Category not found");
    }

    const value = { ...current, name, updatedAt: now };
    validateCategory(value);

    return this.categories.save(value);
  }
}
