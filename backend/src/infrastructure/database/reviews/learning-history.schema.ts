import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";

@Schema({ collection: "exercise-attempts", versionKey: false })
export class ExerciseAttemptDocumentModel {
  @Prop({ required: true })
  _id!: string;

  @Prop({ required: true })
  learnerId!: string;

  @Prop({ required: true })
  exerciseId!: string;

  @Prop({ required: true })
  submittedAnswer!: string;

  @Prop({ required: true, enum: ["correct", "incorrect"] })
  result!: "correct" | "incorrect";

  @Prop({ required: true })
  answeredAt!: Date;
}

export const ExerciseAttemptSchema = SchemaFactory.createForClass(
  ExerciseAttemptDocumentModel,
);
ExerciseAttemptSchema.index({ learnerId: 1, exerciseId: 1, answeredAt: -1 });

@Schema({
  collection: "learner-exercise-states",
  timestamps: true,
  versionKey: false,
})
export class LearnerExerciseStateDocumentModel {
  @Prop({ required: true })
  learnerId!: string;

  @Prop({ required: true })
  exerciseId!: string;

  @Prop({ required: true })
  correctStreak!: number;

  @Prop({ required: true })
  totalAttempts!: number;

  @Prop({ required: true })
  correctAttempts!: number;

  @Prop({ required: true })
  lastReviewedAt!: Date;

  @Prop({ required: true })
  nextReviewAt!: Date;

  createdAt!: Date;

  updatedAt!: Date;
}

export const LearnerExerciseStateSchema = SchemaFactory.createForClass(
  LearnerExerciseStateDocumentModel,
);
LearnerExerciseStateSchema.index(
  { learnerId: 1, exerciseId: 1 },
  { unique: true },
);
LearnerExerciseStateSchema.index({ learnerId: 1, nextReviewAt: 1 });

@Schema({ collection: "study-sessions", timestamps: true, versionKey: false })
export class StudySessionDocumentModel {
  @Prop({ required: true })
  _id!: string;

  @Prop({ required: true })
  learnerId!: string;

  @Prop({ required: true })
  collectionId!: string;

  @Prop()
  categoryId?: string;

  @Prop({ type: [String], default: [] })
  shownExerciseIds!: string[];

  @Prop({ type: [String], default: [] })
  introducedExerciseIds!: string[];

  createdAt!: Date;

  updatedAt!: Date;

  @Prop()
  endedAt?: Date;
}

export const StudySessionSchema = SchemaFactory.createForClass(
  StudySessionDocumentModel,
);
StudySessionSchema.index({ learnerId: 1, updatedAt: -1 });
