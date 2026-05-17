import { Arg, Mutation, Resolver } from 'type-graphql'
import { AuthService } from '../services/auth.service'
import { LoginInput, RefreshTokenInput, RegisterInput } from '../dtos/input/auth.input'
import { AuthOutput } from '../dtos/output/auth.output'

@Resolver()
export class AuthResolver {
  private authService = new AuthService()

  @Mutation(() => AuthOutput)
  async register(
    @Arg('data', () => RegisterInput) data: RegisterInput
  ): Promise<AuthOutput> {
    return this.authService.register(data)
  }

  @Mutation(() => AuthOutput)
  async login(
    @Arg('data', () => LoginInput) data: LoginInput
  ): Promise<AuthOutput> {
    return this.authService.login(data)
  }

  @Mutation(() => AuthOutput)
  async refreshToken(
    @Arg('data', () => RefreshTokenInput) data: RefreshTokenInput
  ): Promise<AuthOutput> {
    return this.authService.refresh(data)
  }

  @Mutation(() => Boolean)
  async logout(
    @Arg('data', () => RefreshTokenInput) data: RefreshTokenInput
  ): Promise<boolean> {
    return this.authService.logout(data)
  }
}
