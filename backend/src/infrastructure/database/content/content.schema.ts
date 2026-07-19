import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

import {
  CONTENT_STATUSES,
  EXERCISE_TYPES,
  type ExerciseContent,
} from "../../../domain/content/content";

@Schema({ collection: "collections", timestamps: true, versionKey: false })
export class CollectionDocumentModel {
  @Prop({ required: true })
  _id!: string;

  @Prop({ required: true, index: true })
  studyLanguage!: string;

  @Prop({ required: true })
  name!: string;

  @Prop()
  description?: string;

  @Prop({ required: true, enum: CONTENT_STATUSES, index: true })
  status!: string;

  createdAt!: Date;

  updatedAt!: Date;
}

export const CollectionSchema = SchemaFactory.createForClass(
  CollectionDocumentModel,
);
CollectionSchema.index({ studyLanguage: 1, status: 1 });

@Schema({ collection: "categories", timestamps: true, versionKey: false })
export class CategoryDocumentModel {
  @Prop({ required: true })
  _id!: string;

  @Prop({ required: true })
  studyLanguage!: string;

  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  slug!: string;

  createdAt!: Date;

  updatedAt!: Date;
}

export const CategorySchema = SchemaFactory.createForClass(
  CategoryDocumentModel,
);
CategorySchema.index({ studyLanguage: 1, slug: 1 }, { unique: true });

@Schema({ collection: "exercises", timestamps: true, versionKey: false })
export class ExerciseDocumentModel {
  @Prop({ required: true })
  _id!: string;

  @Prop({ required: true })
  studyLanguage!: string;

  @Prop({ required: true })
  collectionId!: string;

  @Prop({ type: [String], default: [], index: true })
  categoryIds!: string[];

  @Prop({ required: true, enum: EXERCISE_TYPES })
  type!: string;

  @Prop({ required: true, min: 1, max: 10 })
  level!: number;

  @Prop({ required: true, enum: CONTENT_STATUSES })
  status!: string;

  @Prop({ required: true, type: Object })
  content!: ExerciseContent;

  createdAt!: Date;

  updatedAt!: Date;
}

export const ExerciseSchema = SchemaFactory.createForClass(
  ExerciseDocumentModel,
);
ExerciseSchema.index({ collectionId: 1, status: 1, level: 1 });
ExerciseSchema.index({ categoryIds: 1, status: 1, level: 1 });
