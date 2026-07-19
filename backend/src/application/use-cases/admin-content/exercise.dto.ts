import { Type } from "class-transformer";

import {
  IsArray,
  IsIn,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  Min,
} from "class-validator";

import {
  CONTENT_STATUSES,
  EXERCISE_TYPES,
  type ContentStatus,
  type ExerciseContent,
  type ExerciseType,
} from "../../../domain/content/content";

export class ExerciseFilterDto {
  @IsOptional()
  @IsString()
  collectionId?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsIn(CONTENT_STATUSES)
  status?: ContentStatus;

  @IsOptional()
  @IsIn(EXERCISE_TYPES)
  type?: ExerciseType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10)
  level?: number;
}

export class CreateExerciseDto {
  @IsString()
  collectionId!: string;

  @IsArray()
  @IsString({ each: true })
  categoryIds!: string[];

  @IsIn(EXERCISE_TYPES)
  type!: ExerciseType;

  @IsInt()
  @Min(1)
  @Max(10)
  level!: number;

  @IsOptional()
  @IsIn(CONTENT_STATUSES)
  status?: ContentStatus;

  @IsObject()
  content!: ExerciseContent;
}

export class UpdateExerciseDto {
  @IsOptional()
  @IsString()
  collectionId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categoryIds?: string[];

  @IsOptional()
  @IsIn(EXERCISE_TYPES)
  type?: ExerciseType;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10)
  level?: number;

  @IsOptional()
  @IsIn(CONTENT_STATUSES)
  status?: ContentStatus;

  @IsOptional()
  @IsObject()
  content?: ExerciseContent;
}
