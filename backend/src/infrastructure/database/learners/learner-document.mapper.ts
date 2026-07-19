import type { Learner } from "../../../domain/learners/learner";

import type { LearnerDocumentModel } from "./learner.schema";

export class LearnerDocumentMapper {
  static toDomain(document: LearnerDocumentModel): Learner {
    return {
      id: document._id,
      ...(document.displayName ? { displayName: document.displayName } : {}),
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    };
  }
}
