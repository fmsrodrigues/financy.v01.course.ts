import { describe, expect, it, beforeEach, beforeAll } from 'vitest'
import { buildSchema } from 'type-graphql'
import { createRequire } from 'node:module'
import { AuthResolver } from '../../src/resolvers/auth.resolver'
import { CategoryResolver } from '../../src/resolvers/category.resolver'
import { TransactionResolver } from '../../src/resolvers/transaction.resolver'
import { resetDb } from '../helpers/db'
import { signJwt } from '../../src/utils/jwt'
import { prismaClient } from '../../src/prisma/prisma'
import { GraphQLSchema } from 'graphql'

describe('Category and Transaction flows', () => {
  const require = createRequire(import.meta.url)
  const typeGraphqlRequire = createRequire(require.resolve('type-graphql'))
  const { graphql } = typeGraphqlRequire('graphql') as typeof import('graphql')
  
  let schema: GraphQLSchema

  beforeAll(async () => {
    schema = await buildSchema({
      resolvers: [AuthResolver, CategoryResolver, TransactionResolver],
      validate: false,
    })
  })

  beforeEach(async () => {
    await resetDb()
  })

  it('creates and lists categories and transactions for a user', async () => {
    const registerResult = await graphql({
      schema,
      source: `
        mutation Register($data: RegisterInput!) {
          register(data: $data) { user { id email } }
        }
      `,
      variableValues: {
        data: {
          name: 'Flow User',
          email: 'flow2@financy.local',
          password: 'secret123456',
        },
      },
    })

    expect(registerResult.errors).toBeUndefined()
    const userId = (registerResult.data?.register as any)?.user?.id as string
    const token = signJwt({ id: userId, email: 'flow2@financy.local' }, '15m')
    const authContext = { userId, token, req: {} as any, res: {} as any }

    const createCategoryResult = await graphql({
      schema,
      source: `
        mutation CreateCategory($data: CreateCategoryInput!) {
          createCategory(data: $data) { id name }
        }
      `,
      variableValues: { data: { name: 'Food', color: 'blue', icon: 'utensils' } },
      contextValue: authContext,
    })

    expect(createCategoryResult.errors).toBeUndefined()
    const categoryId = (createCategoryResult.data?.createCategory as any)?.id as string
    expect(categoryId).toBeDefined()

    const createTransactionResult = await graphql({
      schema,
      source: `
        mutation CreateTransaction($data: CreateTransactionInput!) {
          createTransaction(data: $data) { id amount type }
        }
      `,
      variableValues: {
        data: {
          amount: 20,
          type: 'EXPENSE',
          description: 'Snack',
          date: new Date().toISOString(),
          categoryId,
        },
      },
      contextValue: authContext,
    })

    expect(createTransactionResult.errors).toBeUndefined()

    const listCategoriesResult = await graphql({
      schema,
      source: `query { listCategories { id name } }`,
      contextValue: authContext,
    })

    expect(listCategoriesResult.data?.listCategories as any).toHaveLength(1)

    const listTransactionsResult = await graphql({
      schema,
      source: `query { listTransactions { items { id amount type } } }`,
      contextValue: authContext,
    })

    expect((listTransactionsResult.data?.listTransactions as any)?.items).toHaveLength(1)
  })

  it('updates and deletes via GraphQL with auth', async () => {
    const user = await prismaClient.user.create({
      data: {
        name: 'Updater',
        email: 'update@financy.local',
        password: 'secret123456',
      },
    })

    const userId = user.id
    const token = signJwt({ id: userId, email: user.email }, '15m')
    const authContext = { userId, token, req: {} as any, res: {} as any }

    const createCategoryResult = await graphql({
      schema,
      source: `
        mutation CreateCategory($data: CreateCategoryInput!) {
          createCategory(data: $data) { id name }
        }
      `,
      variableValues: { data: { name: 'Fuel', color: 'blue', icon: 'car-front' } },
      contextValue: authContext,
    })

    expect(createCategoryResult.errors).toBeUndefined()
    const categoryId = (createCategoryResult.data?.createCategory as any)?.id as string
    expect(categoryId).toBeDefined()

    const updateCategoryResult = await graphql({
      schema,
      source: `
        mutation UpdateCategory($id: String!, $data: UpdateCategoryInput!) {
          updateCategory(id: $id, data: $data) { id name }
        }
      `,
      variableValues: { id: categoryId, data: { name: 'Fuel Updated' } },
      contextValue: authContext,
    })

    expect(updateCategoryResult.errors).toBeUndefined()
    expect((updateCategoryResult.data?.updateCategory as any)?.name).toBe('Fuel Updated')

    const createTransactionResult = await graphql({
      schema,
      source: `
        mutation CreateTransaction($data: CreateTransactionInput!) {
          createTransaction(data: $data) { id amount }
        }
      `,
      variableValues: {
        data: {
          amount: 55,
          type: 'EXPENSE',
          description: 'Fuel',
          date: new Date().toISOString(),
          categoryId,
        },
      },
      contextValue: authContext,
    })

    const transactionId = (createTransactionResult.data?.createTransaction as any)?.id as string

    const updateTransactionResult = await graphql({
      schema,
      source: `
        mutation UpdateTransaction($id: String!, $data: UpdateTransactionInput!) {
          updateTransaction(id: $id, data: $data) { id amount }
        }
      `,
      variableValues: { id: transactionId, data: { amount: 60 } },
      contextValue: authContext,
    })

    expect((updateTransactionResult.data?.updateTransaction as any)?.amount).toBe(60)

    const deleteTransactionResult = await graphql({
      schema,
      source: `
        mutation DeleteTransaction($id: String!) {
          deleteTransaction(id: $id)
        }
      `,
      variableValues: { id: transactionId },
      contextValue: authContext,
    })

    expect(deleteTransactionResult.data?.deleteTransaction).toBe(true)

    const deleteCategoryResult = await graphql({
      schema,
      source: `
        mutation DeleteCategory($id: String!) {
          deleteCategory(id: $id)
        }
      `,
      variableValues: { id: categoryId },
      contextValue: authContext,
    })

    expect(deleteCategoryResult.data?.deleteCategory).toBe(true)
  })

  it('rejects unauthenticated access', async () => {
    const listCategoriesResult = await graphql({
      schema,
      source: `query { listCategories { id name } }`,
    })

    expect(listCategoriesResult.errors?.[0]?.message).toBe('User not authenticated')
  })

  it('rejects unauthenticated mutation access', async () => {
    const createCategoryResult = await graphql({
      schema,
      source: `
        mutation CreateCategory($data: CreateCategoryInput!) {
          createCategory(data: $data) { id }
        }
      `,
      variableValues: { data: { name: 'Blocked', color: 'red', icon: 'tag' } },
    })

    expect(createCategoryResult.errors?.[0]?.message).toBe('User not authenticated')
  })
})
