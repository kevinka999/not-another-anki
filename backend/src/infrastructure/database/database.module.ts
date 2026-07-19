import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { LEARNER_REPOSITORY } from "../../application/ports/learner.repository";
import { BootstrapDefaultLearnerUseCase } from "../../application/use-cases/learners/bootstrap-default-learner.use-case";
import { ResolveDefaultLearnerUseCase } from "../../application/use-cases/learners/resolve-default-learner.use-case";
import type { Environment } from "../config/environment";
import { LearnerDocumentModel, LearnerSchema } from "./learners/learner.schema";
import { MongoLearnerRepository } from "./learners/mongo-learner.repository";

@Module({
  imports: [
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) => ({
        uri: config.get("mongodbUri", { infer: true }),
        autoIndex: true
      })
    }),
    MongooseModule.forFeature([{ name: LearnerDocumentModel.name, schema: LearnerSchema }])
  ],
  providers: [
    MongoLearnerRepository,
    { provide: LEARNER_REPOSITORY, useExisting: MongoLearnerRepository },
    BootstrapDefaultLearnerUseCase,
    ResolveDefaultLearnerUseCase
  ],
  exports: [LEARNER_REPOSITORY, BootstrapDefaultLearnerUseCase, ResolveDefaultLearnerUseCase, MongooseModule]
})
export class DatabaseModule {}
