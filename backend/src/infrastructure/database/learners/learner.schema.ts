import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";

@Schema({ collection: "learners", timestamps: true, versionKey: false })
export class LearnerDocumentModel {
  @Prop({ required: true, unique: true, index: true })
  _id!: string;

  @Prop()
  displayName?: string;

  createdAt!: Date;
  updatedAt!: Date;
}

export type LearnerDocument = HydratedDocument<LearnerDocumentModel>;
export const LearnerSchema = SchemaFactory.createForClass(LearnerDocumentModel);
