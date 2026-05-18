import { Arg, Ctx, Mutation, Query, Resolver, UseMiddleware } from 'type-graphql'
import { CreateTransactionInput, TransactionFilterInput, UpdateTransactionInput } from '../dtos/input/transaction.input'
import { type GraphqlContext } from '../graphql/context'
import { IsAuth } from '../middlewares/auth.middleware'
import { TransactionModel, TransactionPage } from '../models/transaction.model'
import { TransactionService } from '../services/transaction.service'

@Resolver()
export class TransactionResolver {
  private transactionService = new TransactionService()

  @Query(() => [TransactionModel])
  @UseMiddleware(IsAuth)
  async listTransactions(
    @Ctx() context: GraphqlContext,
    @Arg('filters', () => TransactionFilterInput, { nullable: true }) filters?: TransactionFilterInput
  ): Promise<TransactionModel[]> {
    return this.transactionService.list(context.userId as string, filters)
  }

  @Query(() => TransactionPage)
  @UseMiddleware(IsAuth)
  async listTransactionsPage(
    @Ctx() context: GraphqlContext,
    @Arg('page', () => Number, { defaultValue: 1 }) page: number,
    @Arg('pageSize', () => Number, { defaultValue: 10 }) pageSize: number,
    @Arg('filters', () => TransactionFilterInput, { nullable: true }) filters?: TransactionFilterInput
  ): Promise<TransactionPage> {
    return this.transactionService.listPage(context.userId as string, page, pageSize, filters)
  }

  @Mutation(() => TransactionModel)
  @UseMiddleware(IsAuth)
  async createTransaction(
    @Arg('data', () => CreateTransactionInput) data: CreateTransactionInput,
    @Ctx() context: GraphqlContext
  ): Promise<TransactionModel> {
    try {
      return await this.transactionService.create(context.userId as string, data)
    } catch (error) {
      console.error('[transaction] create failed', {
        userId: context.userId,
        data,
        error,
      })
      throw error
    }
  }

  @Mutation(() => TransactionModel)
  @UseMiddleware(IsAuth)
  async updateTransaction(
    @Arg('id', () => String) id: string,
    @Arg('data', () => UpdateTransactionInput) data: UpdateTransactionInput,
    @Ctx() context: GraphqlContext
  ): Promise<TransactionModel> {
    try {
      return await this.transactionService.update(context.userId as string, id, data)
    } catch (error) {
      console.error('[transaction] update failed', {
        userId: context.userId,
        id,
        data,
        error,
      })
      throw error
    }
  }

  @Mutation(() => Boolean)
  @UseMiddleware(IsAuth)
  async deleteTransaction(
    @Arg('id', () => String) id: string,
    @Ctx() context: GraphqlContext
  ): Promise<boolean> {
    try {
      return await this.transactionService.remove(context.userId as string, id)
    } catch (error) {
      console.error('[transaction] delete failed', {
        userId: context.userId,
        id,
        error,
      })
      throw error
    }
  }
}
