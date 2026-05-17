import { Arg, Ctx, Mutation, Query, Resolver, UseMiddleware } from 'type-graphql'
import { CreateTransactionInput, UpdateTransactionInput } from '../dtos/input/transaction.input'
import { type GraphqlContext } from '../graphql/context'
import { IsAuth } from '../middlewares/auth.middleware'
import { TransactionModel } from '../models/transaction.model'
import { TransactionService } from '../services/transaction.service'

@Resolver()
export class TransactionResolver {
  private transactionService = new TransactionService()

  @Query(() => [TransactionModel])
  @UseMiddleware(IsAuth)
  async listTransactions(@Ctx() context: GraphqlContext): Promise<TransactionModel[]> {
    return this.transactionService.list(context.userId as string)
  }

  @Mutation(() => TransactionModel)
  @UseMiddleware(IsAuth)
  async createTransaction(
    @Arg('data', () => CreateTransactionInput) data: CreateTransactionInput,
    @Ctx() context: GraphqlContext
  ): Promise<TransactionModel> {
    return this.transactionService.create(context.userId as string, data)
  }

  @Mutation(() => TransactionModel)
  @UseMiddleware(IsAuth)
  async updateTransaction(
    @Arg('id', () => String) id: string,
    @Arg('data', () => UpdateTransactionInput) data: UpdateTransactionInput,
    @Ctx() context: GraphqlContext
  ): Promise<TransactionModel> {
    return this.transactionService.update(context.userId as string, id, data)
  }

  @Mutation(() => Boolean)
  @UseMiddleware(IsAuth)
  async deleteTransaction(
    @Arg('id', () => String) id: string,
    @Ctx() context: GraphqlContext
  ): Promise<boolean> {
    return this.transactionService.remove(context.userId as string, id)
  }
}
