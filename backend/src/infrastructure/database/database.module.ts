import { Module } from "@nestjs/common";

import { ConfigService } from "@nestjs/config";

import { MongooseModule } from "@nestjs/mongoose";

import {
  CATEGORY_REPOSITORY,
  COLLECTION_REPOSITORY,
  EXERCISE_REPOSITORY,
} from "../../application/ports/content.repository";

import { LEARNER_REPOSITORY } from "../../application/ports/learner.repository";

import { BootstrapDefaultLearnerUseCase } from "../../application/use-cases/learners/bootstrap-default-learner.use-case";

import { ResolveDefaultLearnerUseCase } from "../../application/use-cases/learners/resolve-default-learner.use-case";

import type { Environment } from "../config/environment";

import { LearnerDocumentModel, LearnerSchema } from "./learners/learner.schema";

import { MongoLearnerRepository } from "./learners/mongo-learner.repository";

import {
  CategoryDocumentModel,
  CategorySchema,
  CollectionDocumentModel,
  CollectionSchema,
  ExerciseDocumentModel,
  ExerciseSchema,
} from "./content/content.schema";

import {
  MongoCategoryRepository,
  MongoCollectionRepository,
  MongoExerciseRepository,
} from "./content/mongo-content.repositories";

import { LEARNING_HISTORY_REPOSITORY } from "../../application/ports/learning-history.repository";

import {
  ExerciseAttemptDocumentModel,
  ExerciseAttemptSchema,
  LearnerExerciseStateDocumentModel,
  LearnerExerciseStateSchema,
  StudySessionDocumentModel,
  StudySessionSchema,
} from "./reviews/learning-history.schema";

import { MongoLearningHistoryRepository } from "./reviews/mongo-learning-history.repository";

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) => ({
        uri: config.get("mongodbUri", { infer: true }),
        autoIndex: true,
      }),
    }),
    MongooseModule.forFeature([
      { name: LearnerDocumentModel.name, schema: LearnerSchema },
      { name: CollectionDocumentModel.name, schema: CollectionSchema },
      { name: CategoryDocumentModel.name, schema: CategorySchema },
      { name: ExerciseDocumentModel.name, schema: ExerciseSchema },
      {
        name: ExerciseAttemptDocumentModel.name,
        schema: ExerciseAttemptSchema,
      },
      {
        name: LearnerExerciseStateDocumentModel.name,
        schema: LearnerExerciseStateSchema,
      },
      { name: StudySessionDocumentModel.name, schema: StudySessionSchema },
    ]),
  ],
  providers: [
    MongoLearnerRepository,
    { provide: LEARNER_REPOSITORY, useExisting: MongoLearnerRepository },
    MongoCollectionRepository,
    MongoCategoryRepository,
    MongoExerciseRepository,
    { provide: COLLECTION_REPOSITORY, useExisting: MongoCollectionRepository },
    { provide: CATEGORY_REPOSITORY, useExisting: MongoCategoryRepository },
    { provide: EXERCISE_REPOSITORY, useExisting: MongoExerciseRepository },
    MongoLearningHistoryRepository,
    {
      provide: LEARNING_HISTORY_REPOSITORY,
      useExisting: MongoLearningHistoryRepository,
    },
    BootstrapDefaultLearnerUseCase,
    ResolveDefaultLearnerUseCase,
  ],
  exports: [
    LEARNER_REPOSITORY,
    COLLECTION_REPOSITORY,
    CATEGORY_REPOSITORY,
    EXERCISE_REPOSITORY,
    LEARNING_HISTORY_REPOSITORY,
    BootstrapDefaultLearnerUseCase,
    ResolveDefaultLearnerUseCase,
    MongooseModule,
  ],
})
export class DatabaseModule {}
