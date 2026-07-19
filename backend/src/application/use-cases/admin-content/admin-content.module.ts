import { Module } from "@nestjs/common";

import { DatabaseModule } from "../../../infrastructure/database/database.module";

import { AdminContentController } from "./admin-content.controller";

import { ManageCategoriesUseCase } from "./manage-categories.use-case";

import { ManageCollectionsUseCase } from "./manage-collections.use-case";

import { ManageExercisesUseCase } from "./manage-exercises.use-case";

import { ListPublishedExercisesUseCase } from "../study-sessions/list-published-exercises.use-case";

@Module({
  imports: [DatabaseModule],
  controllers: [AdminContentController],
  providers: [
    ManageCollectionsUseCase,
    ManageCategoriesUseCase,
    ManageExercisesUseCase,
    ListPublishedExercisesUseCase,
  ],
  exports: [ListPublishedExercisesUseCase],
})
export class AdminContentModule {}
