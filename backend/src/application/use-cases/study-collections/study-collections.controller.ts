import { Controller, Get, Param, Query } from "@nestjs/common";

import { IsOptional, IsString } from "class-validator";

import { GetCollectionProgressUseCase } from "./get-collection-progress.use-case";

import { ListStudyCollectionsUseCase } from "./list-study-collections.use-case";

import { ListStudyCategoriesUseCase } from "./list-study-categories.use-case";

class StudyCollectionFilterDto {
  @IsOptional()
  @IsString()
  studyLanguage?: string;
}
@Controller("study-collections")
export class StudyCollectionsController {
  constructor(
    private readonly list: ListStudyCollectionsUseCase,
    private readonly progress: GetCollectionProgressUseCase,
    private readonly categories: ListStudyCategoriesUseCase,
  ) {}

  @Get() collections(
    @Query()
    query: StudyCollectionFilterDto,
  ) {
    return this.list.execute(query.studyLanguage);
  }

  @Get(":collectionId/progress")
  collectionProgress(
    @Param("collectionId")
    id: string,
  ) {
    return this.progress.execute(id);
  }

  @Get(":collectionId/categories")
  collectionCategories(
    @Param("collectionId")
    id: string,
  ) {
    return this.categories.execute(id);
  }
}
