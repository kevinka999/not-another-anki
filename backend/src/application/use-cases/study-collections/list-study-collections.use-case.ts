import { Inject, Injectable } from "@nestjs/common";

import {
  COLLECTION_REPOSITORY,
  type CollectionRepository,
} from "../../ports/content.repository";

@Injectable()
export class ListStudyCollectionsUseCase {
  constructor(
    @Inject(COLLECTION_REPOSITORY)
    private readonly collections: CollectionRepository,
  ) {}

  execute(studyLanguage?: string) {
    return this.collections.list({
      ...(studyLanguage ? { studyLanguage } : {}),
      status: "published",
    });
  }
}
