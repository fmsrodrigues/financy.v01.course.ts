import { Field, InputType } from 'type-graphql'
import { IsNotEmpty, IsOptional } from 'class-validator'

@InputType()
export class UpdateUserInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty({ message: 'Name cannot be empty' })
  name?: string
}
