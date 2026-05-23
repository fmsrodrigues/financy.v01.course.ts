import { Arg, Ctx, Mutation, Query, Resolver, UseMiddleware } from 'type-graphql'
import { CreateCategoryInput, UpdateCategoryInput } from '../dtos/input/category.input'
import { type GraphqlContext } from '../graphql/context'
import { IsAuth } from '../middlewares/auth.middleware'
import { CategoryModel } from '../models/category.model'
import { CategoryService } from '../services/category.service'

@Resolver()
export class CategoryResolver {
  private categoryService = new CategoryService()

  @Query(() => [CategoryModel])
  @UseMiddleware(IsAuth)
  async listCategories(@Ctx() context: GraphqlContext): Promise<CategoryModel[]> {
    return this.categoryService.list(context.userId as string)
  }

  @Mutation(() => CategoryModel)
  @UseMiddleware(IsAuth)
  async createCategory(
    @Arg('data', () => CreateCategoryInput) data: CreateCategoryInput,
    @Ctx() context: GraphqlContext
  ): Promise<CategoryModel> {
    return this.categoryService.create(context.userId as string, data)
  }

  @Mutation(() => CategoryModel)
  @UseMiddleware(IsAuth)
  async updateCategory(
    @Arg('id', () => String) id: string,
    @Arg('data', () => UpdateCategoryInput) data: UpdateCategoryInput,
    @Ctx() context: GraphqlContext
  ): Promise<CategoryModel> {
    return this.categoryService.update(context.userId as string, id, data)
  }

  @Mutation(() => Boolean)
  @UseMiddleware(IsAuth)
  async deleteCategory(
    @Arg('id', () => String) id: string,
    @Ctx() context: GraphqlContext
  ): Promise<boolean> {
    return this.categoryService.remove(context.userId as string, id)
  }
}
