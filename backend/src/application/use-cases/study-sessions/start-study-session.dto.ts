import { IsOptional, IsString } from "class-validator";

export class StartStudySessionDto {
  @IsString()
  collectionId!: string;

  @IsOptional()
  @IsString()
  categoryId?: string;
}
