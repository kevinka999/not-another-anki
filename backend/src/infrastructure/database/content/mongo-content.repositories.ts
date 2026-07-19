import { Injectable } from "@nestjs/common";

import { InjectModel } from "@nestjs/mongoose";

import type { FilterQuery, Model } from "mongoose";

import type {
  CategoryRepository,
  CollectionRepository,
  ExerciseRepository,
} from "../../../application/ports/content.repository";

import type {
  Category,
  Collection,
  ContentStatus,
  Exercise,
  ExerciseType,
} from "../../../domain/content/content";

import { ContentDocumentMapper } from "./content-document.mapper";

import {
  CategoryDocumentModel,
  CollectionDocumentModel,
  ExerciseDocumentModel,
} from "./content.schema";

@Injectable()
export class MongoCollectionRepository implements CollectionRepository {
  constructor(
    @InjectModel(CollectionDocumentModel.name)
    private readonly model: Model<CollectionDocumentModel>,
  ) {}

  async list(
    filter: { studyLanguage?: string; status?: ContentStatus } = {},
  ): Promise<Collection[]> {
    return (
      await this.model.find(filter).lean<CollectionDocumentModel[]>().exec()
    ).map(ContentDocumentMapper.collection);
  }

  async findById(id: string): Promise<Collection | null> {
    const value = await this.model
      .findById(id)
      .lean<CollectionDocumentModel>()
      .exec();

    return value ? ContentDocumentMapper.collection(value) : null;
  }

  async save(value: Collection): Promise<Collection> {
    const document = await this.model
      .findByIdAndUpdate(
        value.id,
        { ...value, _id: value.id },
        { upsert: true, new: true },
      )
      .lean<CollectionDocumentModel>()
      .exec();

    return ContentDocumentMapper.collection(document);
  }
}

@Injectable()
export class MongoCategoryRepository implements CategoryRepository {
  constructor(
    @InjectModel(CategoryDocumentModel.name)
    private readonly model: Model<CategoryDocumentModel>,
  ) {}

  async list(filter: { studyLanguage?: string } = {}): Promise<Category[]> {
    return (
      await this.model.find(filter).lean<CategoryDocumentModel[]>().exec()
    ).map(ContentDocumentMapper.category);
  }

  async findById(id: string): Promise<Category | null> {
    const value = await this.model
      .findById(id)
      .lean<CategoryDocumentModel>()
      .exec();

    return value ? ContentDocumentMapper.category(value) : null;
  }

  async findByIds(ids: string[]): Promise<Category[]> {
    return (
      await this.model
        .find({ _id: { $in: ids } })
        .lean<CategoryDocumentModel[]>()
        .exec()
    ).map(ContentDocumentMapper.category);
  }

  async save(value: Category): Promise<Category> {
    const document = await this.model
      .findByIdAndUpdate(
        value.id,
        { ...value, _id: value.id },
        { upsert: true, new: true },
      )
      .lean<CategoryDocumentModel>()
      .exec();

    return ContentDocumentMapper.category(document);
  }
}

@Injectable()
export class MongoExerciseRepository implements ExerciseRepository {
  constructor(
    @InjectModel(ExerciseDocumentModel.name)
    private readonly model: Model<ExerciseDocumentModel>,
  ) {}

  async list(
    filter: {
      collectionId?: string;
      categoryId?: string;
      status?: ContentStatus;
      type?: ExerciseType;
      level?: number;
    } = {},
  ): Promise<Exercise[]> {
    const query: FilterQuery<ExerciseDocumentModel> = { ...filter };

    if (filter.categoryId) {
      query.categoryIds = filter.categoryId;
      delete query.categoryId;
    }

    return (
      await this.model.find(query).lean<ExerciseDocumentModel[]>().exec()
    ).map(ContentDocumentMapper.exercise);
  }

  async findById(id: string): Promise<Exercise | null> {
    const value = await this.model
      .findById(id)
      .lean<ExerciseDocumentModel>()
      .exec();

    return value ? ContentDocumentMapper.exercise(value) : null;
  }

  async save(value: Exercise): Promise<Exercise> {
    const document = await this.model
      .findByIdAndUpdate(
        value.id,
        { ...value, _id: value.id },
        { upsert: true, new: true },
      )
      .lean<ExerciseDocumentModel>()
      .exec();

    return ContentDocumentMapper.exercise(document);
  }
}
