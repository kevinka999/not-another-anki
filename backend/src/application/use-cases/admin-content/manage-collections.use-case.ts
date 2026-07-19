import {
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";

import { randomUUID } from "node:crypto";

import {
  COLLECTION_REPOSITORY,
  type CollectionRepository,
} from "../../ports/content.repository";

import {
  validateCollection,
  type Collection,
  type ContentStatus,
} from "../../../domain/content/content";

@Injectable()
export class ManageCollectionsUseCase {
  constructor(
    @Inject(COLLECTION_REPOSITORY)
    private readonly collections: CollectionRepository,
  ) {}

  list(filter: {
    studyLanguage?: string;
    status?: ContentStatus;
  }): Promise<Collection[]> {
    return this.collections.list(filter);
  }

  create(
    input: {
      studyLanguage: string;
      name: string;
      description?: string;
      status?: ContentStatus;
    },
    now = new Date(),
  ): Promise<Collection> {
    const value: Collection = {
      id: randomUUID(),
      studyLanguage: input.studyLanguage,
      name: input.name,
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      status: input.status ?? "draft",
      createdAt: now,
      updatedAt: now,
    };
    validateCollection(value);

    if (value.status === "published" && !value.name.trim()) {
      throw new UnprocessableEntityException(
        "Collection is not valid for learner use",
      );
    }

    return this.collections.save(value);
  }

  async update(
    id: string,
    input: { name?: string; description?: string; status?: ContentStatus },
    now = new Date(),
  ): Promise<Collection> {
    const current = await this.collections.findById(id);

    if (!current) {
      throw new NotFoundException("Collection not found");
    }

    const value = { ...current, ...input, updatedAt: now };
    validateCollection(value);

    return this.collections.save(value);
  }
}
