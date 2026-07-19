import { Injectable } from "@nestjs/common";

import { InjectModel } from "@nestjs/mongoose";

import type { Model } from "mongoose";

import type { LearnerRepository } from "../../../application/ports/learner.repository";

import type { Learner } from "../../../domain/learners/learner";

import { LearnerDocumentMapper } from "./learner-document.mapper";

import { LearnerDocumentModel } from "./learner.schema";

@Injectable()
export class MongoLearnerRepository implements LearnerRepository {
  constructor(
    @InjectModel(LearnerDocumentModel.name)
    private readonly model: Model<LearnerDocumentModel>,
  ) {}

  async findById(id: string): Promise<Learner | null> {
    const document = await this.model
      .findById(id)
      .lean<LearnerDocumentModel>()
      .exec();

    return document ? LearnerDocumentMapper.toDomain(document) : null;
  }

  async createIfMissing(learner: Learner): Promise<Learner> {
    const document = await this.model
      .findOneAndUpdate(
        { _id: learner.id },
        { $setOnInsert: { _id: learner.id, displayName: learner.displayName } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      )
      .lean<LearnerDocumentModel>()
      .exec();

    return LearnerDocumentMapper.toDomain(document);
  }
}
