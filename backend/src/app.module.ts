import { Module } from "@nestjs/common";

import { ConfigModule } from "@nestjs/config";

import { HealthController } from "./application/use-cases/health/health.controller";

import { AdminContentModule } from "./application/use-cases/admin-content/admin-content.module";

import { StudySessionsModule } from "./application/use-cases/study-sessions/study-sessions.module";

import { StudyCollectionsModule } from "./application/use-cases/study-collections/study-collections.module";

import { validateEnvironment } from "./infrastructure/config/environment";

import { DatabaseModule } from "./infrastructure/database/database.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    DatabaseModule,
    AdminContentModule,
    StudySessionsModule,
    StudyCollectionsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
