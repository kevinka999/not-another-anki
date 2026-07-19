import { Module } from "@nestjs/common";

import { DatabaseModule } from "../../../infrastructure/database/database.module";

import { GetCollectionProgressUseCase } from "./get-collection-progress.use-case";

import { ListStudyCollectionsUseCase } from "./list-study-collections.use-case";

import { StudyCollectionsController } from "./study-collections.controller";

import { ListStudyCategoriesUseCase } from "./list-study-categories.use-case";

@Module({
  imports: [DatabaseModule],
  controllers: [StudyCollectionsController],
  providers: [
    ListStudyCollectionsUseCase,
    GetCollectionProgressUseCase,
    ListStudyCategoriesUseCase,
  ],
})
export class StudyCollectionsModule {}
