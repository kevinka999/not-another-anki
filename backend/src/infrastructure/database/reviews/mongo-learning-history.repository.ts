import { Injectable } from "@nestjs/common";

import { InjectConnection, InjectModel } from "@nestjs/mongoose";

import type { ClientSession, Connection, Model } from "mongoose";

import type {
  LearningHistoryRepository,
  LearningHistoryTransaction,
} from "../../../application/ports/learning-history.repository";

import type {
  ExerciseAttempt,
  LearnerExerciseState,
  StudySession,
} from "../../../domain/reviews/learning-history";

import {
  ExerciseAttemptDocumentModel,
  LearnerExerciseStateDocumentModel,
  StudySessionDocumentModel,
} from "./learning-history.schema";

@Injectable()
export class MongoLearningHistoryRepository implements LearningHistoryRepository {
  constructor(
    @InjectModel(ExerciseAttemptDocumentModel.name)
    private readonly attempts: Model<ExerciseAttemptDocumentModel>,
    @InjectModel(LearnerExerciseStateDocumentModel.name)
    private readonly states: Model<LearnerExerciseStateDocumentModel>,
    @InjectModel(StudySessionDocumentModel.name)
    private readonly sessions: Model<StudySessionDocumentModel>,
    @InjectConnection()
    private readonly connection: Connection,
  ) {}

  async appendAttempt(
    value: ExerciseAttempt,
    session?: ClientSession,
  ): Promise<ExerciseAttempt> {
    await this.attempts.create([{ ...value, _id: value.id }], { session });

    return value;
  }

  async saveState(
    value: LearnerExerciseState,
    session?: ClientSession,
  ): Promise<LearnerExerciseState> {
    await this.states
      .updateOne(
        { learnerId: value.learnerId, exerciseId: value.exerciseId },
        value,
        {
          upsert: true,
          session,
        },
      )
      .exec();

    return value;
  }

  async findAttempt(
    learnerId: string,
    exerciseId: string,
    answeredAt?: Date,
  ): Promise<ExerciseAttempt | null> {
    const value = await this.attempts
      .findOne({ learnerId, exerciseId, ...(answeredAt ? { answeredAt } : {}) })
      .sort({ answeredAt: -1 })
      .lean<ExerciseAttemptDocumentModel>()
      .exec();

    return value ? { ...value, id: value._id } : null;
  }

  async listAttempts(
    learnerId: string,
    exerciseIds?: string[],
  ): Promise<ExerciseAttempt[]> {
    return (
      await this.attempts
        .find({
          learnerId,
          ...(exerciseIds ? { exerciseId: { $in: exerciseIds } } : {}),
        })
        .lean<ExerciseAttemptDocumentModel[]>()
        .exec()
    ).map((value) => ({ ...value, id: value._id }));
  }

  async findState(
    learnerId: string,
    exerciseId: string,
  ): Promise<LearnerExerciseState | null> {
    return this.states
      .findOne({ learnerId, exerciseId })
      .lean<LearnerExerciseState>()
      .exec();
  }

  async listStates(
    learnerId: string,
    exerciseIds?: string[],
    dueBefore?: Date,
  ): Promise<LearnerExerciseState[]> {
    return this.states
      .find({
        learnerId,
        ...(exerciseIds ? { exerciseId: { $in: exerciseIds } } : {}),
        ...(dueBefore ? { nextReviewAt: { $lte: dueBefore } } : {}),
      })
      .lean<LearnerExerciseState[]>()
      .exec();
  }

  async createSession(value: StudySession): Promise<StudySession> {
    await this.sessions.create({ ...value, _id: value.id });

    return value;
  }

  async findSession(
    id: string,
    learnerId: string,
  ): Promise<StudySession | null> {
    const value = await this.sessions
      .findOne({ _id: id, learnerId })
      .lean<StudySessionDocumentModel>()
      .exec();

    return value ? { ...value, id: value._id } : null;
  }

  async saveSession(value: StudySession): Promise<StudySession> {
    await this.sessions
      .updateOne({ _id: value.id, learnerId: value.learnerId }, value)
      .exec();

    return value;
  }

  async transaction<T>(
    work: (transaction: LearningHistoryTransaction) => Promise<T>,
  ): Promise<T> {
    const session = await this.connection.startSession();

    try {
      let result!: T;
      await session.withTransaction(async () => {
        result = await work({
          appendAttempt: (value) => this.appendAttempt(value, session),
          saveState: (value) => this.saveState(value, session),
        });
      });

      return result;
    } finally {
      await session.endSession();
    }
  }
}
