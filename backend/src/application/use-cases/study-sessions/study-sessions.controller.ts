import { Body, Controller, Param, Post } from "@nestjs/common";

import { StartStudySessionDto } from "./start-study-session.dto";

import { StartStudySessionUseCase } from "./start-study-session.use-case";

import { SubmitAttemptDto } from "./submit-attempt.dto";

import { SubmitAttemptUseCase } from "./submit-attempt.use-case";

import { ContinueStudySessionUseCase } from "./continue-study-session.use-case";

@Controller("study-sessions")
export class StudySessionsController {
  constructor(
    private readonly start: StartStudySessionUseCase,
    private readonly submit: SubmitAttemptUseCase,
    private readonly continueSession: ContinueStudySessionUseCase,
  ) {}

  @Post() create(
    @Body()
    body: StartStudySessionDto,
  ) {
    return this.start.execute(body);
  }

  @Post(":sessionId/exercises/:exerciseId/attempts")
  attempt(
    @Param("sessionId")
    sessionId: string,
    @Param("exerciseId")
    exerciseId: string,
    @Body()
    body: SubmitAttemptDto,
  ) {
    return this.submit.execute(sessionId, exerciseId, body.submittedAnswer);
  }

  @Post(":sessionId/continue") next(
    @Param("sessionId")
    sessionId: string,
  ) {
    return this.continueSession.execute(sessionId);
  }
}
