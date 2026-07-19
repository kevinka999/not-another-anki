import { IsOptional, IsString, Matches, MinLength } from "class-validator";

export class CategoryFilterDto {
  @IsOptional()
  @IsString()
  studyLanguage?: string;
}

export class CreateCategoryDto {
  @Matches(/^[a-z]{2,3}(?:-[A-Z]{2})?$/)
  studyLanguage!: string;

  @IsString()
  @MinLength(1)
  name!: string;

  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;
}

export class UpdateCategoryDto {
  @IsString()
  @MinLength(1)
  name!: string;
}
