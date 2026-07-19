import { ValidationPipe } from "@nestjs/common";

import { ConfigService } from "@nestjs/config";

import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";

import type { Environment } from "./infrastructure/config/environment";

import { HttpExceptionFilter } from "./infrastructure/http/http-exception.filter";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<Environment, true>>(ConfigService);
  app.setGlobalPrefix("api");
  app.enableCors({ origin: config.get("frontendOrigin", { infer: true }) });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(config.get("port", { infer: true }));
}

void bootstrap();
