import { Field, InputType } from 'type-graphql'
import { IsNotEmpty, IsOptional, MaxLength } from 'class-validator'

@InputType()
export class CreateCategoryInput {
  @Field(() => String)
  @IsNotEmpty({ message: 'Name is required' })
  name!: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  @MaxLength(255, { message: 'Description is too long' })
  description?: string

  @Field(() => String)
  @IsNotEmpty({ message: 'Color is required' })
  color!: string

  @Field(() => String)
  @IsNotEmpty({ message: 'Icon is required' })
  icon!: string
}

@InputType()
export class UpdateCategoryInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty({ message: 'Name cannot be empty' })
  name?: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  @MaxLength(255, { message: 'Description is too long' })
  description?: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty({ message: 'Color cannot be empty' })
  color?: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty({ message: 'Icon cannot be empty' })
  icon?: string
}
