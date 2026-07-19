import type {
  Category,
  Collection,
  Exercise,
} from "../../../domain/content/content";

import type {
  CategoryDocumentModel,
  CollectionDocumentModel,
  ExerciseDocumentModel,
} from "./content.schema";

export const ContentDocumentMapper = {
  collection(this: void, document: CollectionDocumentModel): Collection {
    return { ...document, id: document._id } as Collection;
  },
  category(this: void, document: CategoryDocumentModel): Category {
    return { ...document, id: document._id };
  },
  exercise(this: void, document: ExerciseDocumentModel): Exercise {
    return { ...document, id: document._id } as Exercise;
  },
};
