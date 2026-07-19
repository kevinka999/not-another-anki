import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../../infrastructure/database/database.module";
import { StartStudySessionUseCase } from "./start-study-session.use-case";
import { StudySessionsController } from "./study-sessions.controller";
@Module({ imports: [DatabaseModule], controllers: [StudySessionsController], providers: [StartStudySessionUseCase] })
export class StudySessionsModule {}
