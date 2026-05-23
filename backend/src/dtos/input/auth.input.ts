import { Field, InputType } from 'type-graphql'
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator'

@InputType()
export class RegisterInput {
  @Field(() => String)
  @IsNotEmpty({ message: 'Name is required' })
  name!: string

  @Field(() => String)
  @IsEmail({}, { message: 'Invalid email' })
  email!: string

  @Field(() => String)
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  password!: string
}

@InputType()
export class LoginInput {
  @Field(() => String)
  @IsEmail({}, { message: 'Invalid email' })
  email!: string

  @Field(() => String)
  @IsNotEmpty({ message: 'Password is required' })
  password!: string
}

@InputType()
export class RefreshTokenInput {
  @Field(() => String)
  @IsNotEmpty({ message: 'Refresh token is required' })
  refreshToken!: string
}
