import { Module } from "@nestjs/common";

import { DatabaseModule } from "../../../infrastructure/database/database.module";

import { StartStudySessionUseCase } from "./start-study-session.use-case";

import { StudySessionsController } from "./study-sessions.controller";

import { SubmitAttemptUseCase } from "./submit-attempt.use-case";

import { ContinueStudySessionUseCase } from "./continue-study-session.use-case";

@Module({
  imports: [DatabaseModule],
  controllers: [StudySessionsController],
  providers: [
    StartStudySessionUseCase,
    SubmitAttemptUseCase,
    ContinueStudySessionUseCase,
  ],
})
export class StudySessionsModule {}
