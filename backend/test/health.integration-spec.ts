import { Test } from "@nestjs/testing";

import type { INestApplication } from "@nestjs/common";

import request from "supertest";

import type { Server } from "node:http";

import { HealthController } from "../src/application/use-cases/health/health.controller";

describe("health", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [HealthController],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix("api");
    await app.init();
  });

  afterAll(async () => app.close());

  it("reports the API is healthy", async () => {
    const server = app.getHttpServer() as Server;
    await request(server)
      .get("/api/health")
      .expect(200)
      .expect({ status: "ok" });
  });
});
