import { ConfigService } from "@nestjs/config";

import type { LearnerRepository } from "../../ports/learner.repository";

import type { Learner } from "../../../domain/learners/learner";

import type { Environment } from "../../../infrastructure/config/environment";

import { BootstrapDefaultLearnerUseCase } from "./bootstrap-default-learner.use-case";

class MemoryLearnerRepository implements LearnerRepository {
  private readonly learners = new Map<string, Learner>();

  findById(id: string): Promise<Learner | null> {
    return Promise.resolve(this.learners.get(id) ?? null);
  }

  createIfMissing(learner: Learner): Promise<Learner> {
    const existing = this.learners.get(learner.id);

    if (existing) {
      return Promise.resolve(existing);
    }

    this.learners.set(learner.id, learner);

    return Promise.resolve(learner);
  }
}

describe("BootstrapDefaultLearnerUseCase", () => {
  it("is idempotent and keeps one stable learner", async () => {
    const repository = new MemoryLearnerRepository();
    const config = { get: () => "default-learner" } as unknown as ConfigService<
      Environment,
      true
    >;
    const useCase = new BootstrapDefaultLearnerUseCase(repository, config);
    const first = await useCase.execute(new Date("2026-01-01"));
    const second = await useCase.execute(new Date("2026-02-01"));
    expect(second).toEqual(first);
  });
});
