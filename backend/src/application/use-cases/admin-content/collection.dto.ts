import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from "class-validator";

import {
  CONTENT_STATUSES,
  type ContentStatus,
} from "../../../domain/content/content";

export class CollectionFilterDto {
  @IsOptional()
  @IsString()
  studyLanguage?: string;

  @IsOptional()
  @IsIn(CONTENT_STATUSES)
  status?: ContentStatus;
}

export class CreateCollectionDto {
  @Matches(/^[a-z]{2,3}(?:-[A-Z]{2})?$/)
  studyLanguage!: string;

  @IsString()
  @MinLength(1)
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(CONTENT_STATUSES)
  status?: ContentStatus;
}

export class UpdateCollectionDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(CONTENT_STATUSES)
  status?: ContentStatus;
}
