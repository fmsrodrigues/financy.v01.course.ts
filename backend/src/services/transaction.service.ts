import { prismaClient } from '../../prisma/prisma'
import { CreateTransactionInput, TransactionFilterInput, UpdateTransactionInput } from '../dtos/input/transaction.input'
import { isTransactionType } from '../utils/transaction-type'

export class TransactionService {
  private buildWhere(userId: string, filters?: TransactionFilterInput) {
    const where: any = { userId }

    if (filters?.search) {
      where.OR = [
        { description: { contains: filters.search, mode: 'insensitive' } },
        { category: { name: { contains: filters.search, mode: 'insensitive' } } },
      ]
    }

    if (filters?.type) {
      where.type = filters.type
    }

    if (filters?.categoryId) {
      where.categoryId = filters.categoryId
    }

    if (filters?.period) {
      const [year, month] = filters.period.split('-').map(Number)
      if (year && month) {
        const start = new Date(year, month - 1, 1)
        const end = new Date(year, month, 1)
        where.date = { gte: start, lt: end }
      }
    }

    return where
  }

  async list(userId: string, filters?: TransactionFilterInput) {
    const where = this.buildWhere(userId, filters)

    return prismaClient.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
      include: { category: true },
    })
  }

  async listPage(userId: string, page: number, pageSize: number, filters?: TransactionFilterInput) {
    const where = this.buildWhere(userId, filters)
    const safePage = Number.isFinite(page) && page > 0 ? page : 1
    const safePageSize = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10

    const [items, total] = await Promise.all([
      prismaClient.transaction.findMany({
        where,
        orderBy: { date: 'desc' },
        include: { category: true },
        skip: (safePage - 1) * safePageSize,
        take: safePageSize,
      }),
      prismaClient.transaction.count({ where }),
    ])

    return {
      items,
      total,
      page: safePage,
      pageSize: safePageSize,
    }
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
