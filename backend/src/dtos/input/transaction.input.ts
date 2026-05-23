import { Field, GraphQLISODateTime, InputType } from 'type-graphql'
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsPositive, MaxLength } from 'class-validator'

export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

@InputType()
export class CreateTransactionInput {
  @Field(() => Number)
  @IsNumber({}, { message: 'Amount must be a number' })
  @IsPositive({ message: 'Amount must be positive' })
  amount!: number

  @Field(() => String)
  @IsEnum(TransactionType, { message: 'Invalid transaction type' })
  type!: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  @MaxLength(255, { message: 'Description is too long' })
  description?: string

  @Field(() => GraphQLISODateTime)
  @IsNotEmpty({ message: 'Date is required' })
  date!: Date

  @Field(() => String)
  @IsNotEmpty({ message: 'Category ID is required' })
  categoryId!: string
}

@InputType()
export class UpdateTransactionInput {
  @Field(() => Number, { nullable: true })
  @IsOptional()
  @IsNumber({}, { message: 'Amount must be a number' })
  @IsPositive({ message: 'Amount must be positive' })
  amount?: number

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsEnum(TransactionType, { message: 'Invalid transaction type' })
  type?: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  @MaxLength(255, { message: 'Description is too long' })
  description?: string

  @Field(() => GraphQLISODateTime, { nullable: true })
  @IsOptional()
  date?: Date

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsNotEmpty({ message: 'Category ID cannot be empty' })
  categoryId?: string
}

@InputType()
export class TransactionFilterInput {
  @Field(() => String, { nullable: true })
  @IsOptional()
  search?: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsEnum(TransactionType, { message: 'Invalid transaction type' })
  type?: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  categoryId?: string

  @Field(() => String, { nullable: true })
  @IsOptional()
  period?: string
}
