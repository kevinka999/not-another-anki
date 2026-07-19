import { Module } from "@nestjs/common";
import { DatabaseModule } from "../../../infrastructure/database/database.module";
import { AdminContentController } from "./admin-content.controller";
import { ManageCategoriesUseCase } from "./manage-categories.use-case";
import { ManageCollectionsUseCase } from "./manage-collections.use-case";

@Module({ imports: [DatabaseModule], controllers: [AdminContentController], providers: [ManageCollectionsUseCase, ManageCategoriesUseCase] })
export class AdminContentModule {}
