import { IsString } from "class-validator";

export class SubmitAttemptDto {
  @IsString()
  submittedAnswer!: string;
}
