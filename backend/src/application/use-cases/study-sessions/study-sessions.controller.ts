import { Body, Controller, Post } from "@nestjs/common";
import { StartStudySessionDto } from "./start-study-session.dto";
import { StartStudySessionUseCase } from "./start-study-session.use-case";
@Controller("study-sessions")
export class StudySessionsController {
  constructor(private readonly start: StartStudySessionUseCase) {}
  @Post() create(@Body() body: StartStudySessionDto) { return this.start.execute(body); }
}
