import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { prismaClient } from '../../src/prisma/prisma'
import { CategoryService } from '../../src/services/category.service'
import { resetDb } from '../helpers/db'
import { hashPassword } from '../../src/utils/hash'

describe('CategoryService', () => {
  const service = new CategoryService()

  beforeEach(async () => {
    await resetDb()
  })

  afterAll(async () => {
    await resetDb()
  })

  it('creates, lists, updates, and deletes a category scoped to user', async () => {
    const user = await prismaClient.user.create({
      data: {
        name: 'User A',
        email: 'user-a@financy.local',
        password: await hashPassword('secret123'),
      },
    })

    const created = await service.create(user.id, { name: 'Food', color: 'blue', icon: 'utensils' })
    expect(created.name).toBe('Food')

    const listed = await service.list(user.id)
    expect(listed).toHaveLength(1)

    const updated = await service.update(user.id, created.id, { name: 'Groceries' })
    expect(updated.name).toBe('Groceries')

    const removed = await service.remove(user.id, created.id)
    expect(removed).toBe(true)
  })

  it('prevents access to another user category', async () => {
    const [userA, userB] = await Promise.all([
      prismaClient.user.create({
        data: {
          name: 'User A',
          email: 'user-a2@financy.local',
          password: await hashPassword('secret123'),
        },
      }),
      prismaClient.user.create({
        data: {
          name: 'User B',
          email: 'user-b@financy.local',
          password: await hashPassword('secret123'),
        },
      }),
    ])

    const category = await service.create(userA.id, { name: 'Salary', color: 'green', icon: 'briefcase-business' })

    await expect(service.update(userB.id, category.id, { name: 'Nope' })).rejects.toThrow(
      'Category not found'
    )
    await expect(service.remove(userB.id, category.id)).rejects.toThrow('Category not found')
  })

  it('deletes category and cascades transactions', async () => {
    const user = await prismaClient.user.create({
      data: {
        name: 'User C',
        email: 'user-c@financy.local',
        password: await hashPassword('secret123'),
      },
    })

    const category = await service.create(user.id, { name: 'Bills', color: 'red', icon: 'tag' })

    await prismaClient.transaction.create({
      data: {
        amount: 90,
        type: 'EXPENSE',
        date: new Date(),
        userId: user.id,
        categoryId: category.id,
      },
    })

    const removed = await service.remove(user.id, category.id)
    expect(removed).toBe(true)

    const transactions = await prismaClient.transaction.findMany({
      where: { categoryId: category.id },
    })
    expect(transactions).toHaveLength(0)
  })
})
