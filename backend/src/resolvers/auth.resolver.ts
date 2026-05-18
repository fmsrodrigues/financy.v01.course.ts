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
    try {
      return await this.authService.register(data)
    } catch (error) {
      console.error('[auth] register failed', { email: data.email, error })
      throw error
    }
  }

  @Mutation(() => AuthOutput)
  async login(
    @Arg('data', () => LoginInput) data: LoginInput
  ): Promise<AuthOutput> {
    try {
      return await this.authService.login(data)
    } catch (error) {
      console.error('[auth] login failed', { email: data.email, error })
      throw error
    }
  }

  @Mutation(() => AuthOutput)
  async refreshToken(
    @Arg('data', () => RefreshTokenInput) data: RefreshTokenInput
  ): Promise<AuthOutput> {
    try {
      return await this.authService.refresh(data)
    } catch (error) {
      console.error('[auth] refresh failed', { error })
      throw error
    }
  }

  @Mutation(() => Boolean)
  async logout(
    @Arg('data', () => RefreshTokenInput) data: RefreshTokenInput
  ): Promise<boolean> {
    try {
      return await this.authService.logout(data)
    } catch (error) {
      console.error('[auth] logout failed', { error })
      throw error
    }
  }
}
