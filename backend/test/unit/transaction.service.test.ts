import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { prismaClient } from '../../src/prisma/prisma'
import { TransactionService } from '../../src/services/transaction.service'
import { resetDb } from '../helpers/db'
import { hashPassword } from '../../src/utils/hash'
import { TRANSACTION_TYPES } from '../../src/utils/transaction-type'

describe('TransactionService', () => {
  const service = new TransactionService()

  beforeEach(async () => {
    await resetDb()
  })

  afterAll(async () => {
    await resetDb()
  })

  it('creates, lists, updates, and deletes a transaction scoped to user', async () => {
    const user = await prismaClient.user.create({
      data: {
        name: 'User A',
        email: 'user-a3@financy.local',
        password: await hashPassword('secret123'),
      },
    })

    const category = await prismaClient.category.create({
      data: {
        name: 'Food',
        color: 'blue',
        icon: 'utensils',
        userId: user.id,
      },
    })

    const created = await service.create(user.id, {
      amount: 25.5,
      type: TRANSACTION_TYPES.expense,
      description: 'Dinner',
      date: new Date(),
      categoryId: category.id,
    })

    const listed = await service.list(user.id)
    expect(listed.items).toHaveLength(1)
    expect(listed.items[0]!.id).toBe(created.id)

    const updated = await service.update(user.id, created.id, {
      amount: 30,
      type: TRANSACTION_TYPES.expense,
      description: 'Dinner updated',
    })

    expect(updated.amount).toBe(30)
    expect(updated.description).toBe('Dinner updated')

    const removed = await service.remove(user.id, created.id)
    expect(removed).toBe(true)
  })

  it('rejects invalid transaction type', async () => {
    const user = await prismaClient.user.create({
      data: {
        name: 'User A',
        email: 'user-a4@financy.local',
        password: await hashPassword('secret123'),
      },
    })

    const category = await prismaClient.category.create({
      data: {
        name: 'Salary',
        color: 'green',
        icon: 'briefcase-business',
        userId: user.id,
      },
    })

    await expect(
      service.create(user.id, {
        amount: 100,
        type: 'OTHER',
        description: 'Invalid',
        date: new Date(),
        categoryId: category.id,
      })
    ).rejects.toThrow('Invalid transaction type')
  })

  it('prevents access to another user transaction', async () => {
    const userA = await prismaClient.user.create({
      data: {
        name: 'User A',
        email: 'user-a5@financy.local',
        password: await hashPassword('secret123'),
      },
    })

    const userB = await prismaClient.user.create({
      data: {
        name: 'User B',
        email: 'user-b5@financy.local',
        password: await hashPassword('secret123'),
      },
    })

    const category = await prismaClient.category.create({
      data: {
        name: 'Travel',
        color: 'purple',
        icon: 'car-front',
        userId: userA.id,
      },
    })

    const transaction = await service.create(userA.id, {
      amount: 77,
      type: TRANSACTION_TYPES.expense,
      description: 'Taxi',
      date: new Date(),
      categoryId: category.id,
    })

    await expect(service.update(userB.id, transaction.id, { description: 'Nope' })).rejects.toThrow(
      'Transaction not found'
    )
    await expect(service.remove(userB.id, transaction.id)).rejects.toThrow('Transaction not found')
  })

  it('rejects transaction with category from another user', async () => {
    await resetDb()
    const userA = await prismaClient.user.create({
      data: {
        name: 'User A',
        email: 'user-a6@financy.local',
        password: await hashPassword('secret123'),
      },
    })

    const userB = await prismaClient.user.create({
      data: {
        name: 'User B',
        email: 'user-b6@financy.local',
        password: await hashPassword('secret123'),
      },
    })

    const category = await prismaClient.category.create({
      data: {
        name: 'Salary',
        color: 'green',
        icon: 'briefcase-business',
        userId: userA.id,
      },
    })

    await expect(
      service.create(userB.id, {
        amount: 1000,
        type: TRANSACTION_TYPES.income,
        description: 'Invalid category owner',
        date: new Date(),
        categoryId: category.id,
      })
    ).rejects.toThrow('Category not found')
  })
})
