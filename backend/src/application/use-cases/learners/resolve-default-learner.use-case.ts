import { Inject, Injectable } from "@nestjs/common";

import { ConfigService } from "@nestjs/config";

import {
  LEARNER_REPOSITORY,
  type LearnerRepository,
} from "../../ports/learner.repository";

import type { Learner } from "../../../domain/learners/learner";

import type { Environment } from "../../../infrastructure/config/environment";

import { BootstrapDefaultLearnerUseCase } from "./bootstrap-default-learner.use-case";

@Injectable()
export class ResolveDefaultLearnerUseCase {
  constructor(
    @Inject(LEARNER_REPOSITORY)
    private readonly learners: LearnerRepository,
    private readonly config: ConfigService<Environment, true>,
    private readonly bootstrap: BootstrapDefaultLearnerUseCase,
  ) {}

  async execute(): Promise<Learner> {
    const id = this.config.get("defaultLearnerId", { infer: true });

    return (await this.learners.findById(id)) ?? this.bootstrap.execute();
  }
}
