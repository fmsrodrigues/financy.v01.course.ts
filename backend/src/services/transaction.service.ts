import { prismaClient } from '../../prisma/prisma'
import { CreateTransactionInput, UpdateTransactionInput } from '../dtos/input/transaction.input'
import { isTransactionType } from '../utils/transaction-type'

export class TransactionService {
  async list(userId: string) {
    return prismaClient.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      include: { category: true },
    })
  }

  async create(userId: string, data: CreateTransactionInput) {
    if (!isTransactionType(data.type)) throw new Error('Invalid transaction type')

    const category = await prismaClient.category.findFirst({
      where: { id: data.categoryId, userId },
    })
    if (!category) throw new Error('Category not found')

    return prismaClient.transaction.create({
      data: {
        amount: data.amount,
        type: data.type,
        description: data.description,
        date: data.date,
        categoryId: data.categoryId,
        userId,
      },
      include: { category: true },
    })
  }

  async update(userId: string, id: string, data: UpdateTransactionInput) {
    const existing = await prismaClient.transaction.findFirst({
      where: { id, userId },
    })
    if (!existing) throw new Error('Transaction not found')

    if (data.type && !isTransactionType(data.type)) {
      throw new Error('Invalid transaction type')
    }

    if (data.categoryId) {
      const category = await prismaClient.category.findFirst({
        where: { id: data.categoryId, userId },
      })
      if (!category) throw new Error('Category not found')
    }

    return prismaClient.transaction.update({
      where: { id },
      data: {
        amount: data.amount ?? existing.amount,
        type: data.type ?? existing.type,
        description: data.description ?? existing.description,
        date: data.date ?? existing.date,
        categoryId: data.categoryId ?? existing.categoryId,
      },
      include: { category: true },
    })
  }

  async remove(userId: string, id: string) {
    const existing = await prismaClient.transaction.findFirst({
      where: { id, userId },
    })
    if (!existing) throw new Error('Transaction not found')

    await prismaClient.transaction.delete({
      where: { id },
    })
    return true
  }
}
