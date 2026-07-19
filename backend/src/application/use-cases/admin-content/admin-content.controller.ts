import { Body, Controller, Get, Param, Patch, Post, Query } from "@nestjs/common";
import { CategoryFilterDto, CreateCategoryDto, UpdateCategoryDto } from "./category.dto";
import { CollectionFilterDto, CreateCollectionDto, UpdateCollectionDto } from "./collection.dto";
import { ManageCategoriesUseCase } from "./manage-categories.use-case";
import { ManageCollectionsUseCase } from "./manage-collections.use-case";

@Controller("admin")
export class AdminContentController {
  constructor(private readonly collections: ManageCollectionsUseCase, private readonly categories: ManageCategoriesUseCase) {}
  @Get("collections") listCollections(@Query() query: CollectionFilterDto) { return this.collections.list(query); }
  @Post("collections") createCollection(@Body() body: CreateCollectionDto) { return this.collections.create(body); }
  @Patch("collections/:collectionId") updateCollection(@Param("collectionId") id: string, @Body() body: UpdateCollectionDto) { return this.collections.update(id, body); }
  @Get("categories") listCategories(@Query() query: CategoryFilterDto) { return this.categories.list(query); }
  @Post("categories") createCategory(@Body() body: CreateCategoryDto) { return this.categories.create(body); }
  @Patch("categories/:categoryId") updateCategory(@Param("categoryId") id: string, @Body() body: UpdateCategoryDto) { return this.categories.update(id, body.name); }
}
