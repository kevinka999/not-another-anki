import type { Learner } from "../../domain/learners/learner";

export const LEARNER_REPOSITORY = Symbol("LEARNER_REPOSITORY");

export interface LearnerRepository {
  findById(id: string): Promise<Learner | null>;
  createIfMissing(learner: Learner): Promise<Learner>;
}
