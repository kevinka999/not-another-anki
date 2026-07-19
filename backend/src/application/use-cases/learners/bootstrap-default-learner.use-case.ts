import { Inject, Injectable } from "@nestjs/common";

import { ConfigService } from "@nestjs/config";

import {
  LEARNER_REPOSITORY,
  type LearnerRepository,
} from "../../ports/learner.repository";

import type { Learner } from "../../../domain/learners/learner";

import type { Environment } from "../../../infrastructure/config/environment";

@Injectable()
export class BootstrapDefaultLearnerUseCase {
  constructor(
    @Inject(LEARNER_REPOSITORY)
    private readonly learners: LearnerRepository,
    private readonly config: ConfigService<Environment, true>,
  ) {}

  execute(now = new Date()): Promise<Learner> {
    return this.learners.createIfMissing({
      id: this.config.get("defaultLearnerId", { infer: true }),
      displayName: "Default learner",
      createdAt: now,
      updatedAt: now,
    });
  }
}
