import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { HealthController } from "./application/use-cases/health/health.controller";
import { AdminContentModule } from "./application/use-cases/admin-content/admin-content.module";
import { validateEnvironment } from "./infrastructure/config/environment";
import { DatabaseModule } from "./infrastructure/database/database.module";

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }), DatabaseModule, AdminContentModule],
  controllers: [HealthController]
})
export class AppModule {}
