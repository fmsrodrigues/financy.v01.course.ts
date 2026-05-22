import { Arg, Ctx, Mutation, Resolver, UseMiddleware } from 'type-graphql'
import { UserService } from '../services/user.service'
import { UpdateUserInput } from '../dtos/input/user.input'
import { UserModel } from '../models/user.model'
import { IsAuth } from '../middlewares/auth.middleware'
import { type GraphqlContext } from '../graphql/context'

@Resolver(() => UserModel)
export class UserResolver {
  private userService = new UserService()

  @Mutation(() => UserModel)
  @UseMiddleware(IsAuth)
  async updateProfile(
    @Ctx() context: GraphqlContext,
    @Arg('data', () => UpdateUserInput) data: UpdateUserInput
  ): Promise<UserModel> {
    try {
      return await this.userService.update(context.userId as string, data)
    } catch (error) {
      console.error('[user] update failed', { userId: context.userId, data, error })
      throw error
    }
  }
}
