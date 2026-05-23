import { Field, GraphQLISODateTime, ID, ObjectType } from 'type-graphql'
import { CategoryModel } from './category.model'

@ObjectType()
export class TransactionModel {
  @Field(() => ID)
  id!: string

  @Field(() => Number)
  amount!: number

  @Field(() => String)
  type!: string

  @Field(() => String, { nullable: true })
  description!: string | null

  @Field(() => GraphQLISODateTime)
  date!: Date

  @Field(() => CategoryModel)
  category!: CategoryModel

  @Field(() => GraphQLISODateTime)
  createdAt!: Date

  @Field(() => GraphQLISODateTime)
  updatedAt!: Date
}

@ObjectType()
export class TransactionPage {
  @Field(() => [TransactionModel])
  items!: TransactionModel[]

  @Field(() => Number)
  total!: number

  @Field(() => Number)
  page!: number

  @Field(() => Number)
  pageSize!: number
}
