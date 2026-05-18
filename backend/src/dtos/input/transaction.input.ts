import { Field, GraphQLISODateTime, InputType } from 'type-graphql'

@InputType()
export class CreateTransactionInput {
  @Field(() => Number)
  amount!: number

  @Field(() => String)
  type!: string

  @Field(() => String, { nullable: true })
  description?: string

  @Field(() => GraphQLISODateTime)
  date!: Date

  @Field(() => String)
  categoryId!: string
}

@InputType()
export class UpdateTransactionInput {
  @Field(() => Number, { nullable: true })
  amount?: number

  @Field(() => String, { nullable: true })
  type?: string

  @Field(() => String, { nullable: true })
  description?: string

  @Field(() => GraphQLISODateTime, { nullable: true })
  date?: Date

  @Field(() => String, { nullable: true })
  categoryId?: string
}

@InputType()
export class TransactionFilterInput {
  @Field(() => String, { nullable: true })
  search?: string

  @Field(() => String, { nullable: true })
  type?: string

  @Field(() => String, { nullable: true })
  categoryId?: string

  @Field(() => String, { nullable: true })
  period?: string
}
