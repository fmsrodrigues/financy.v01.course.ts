import { describe, expect, it, beforeEach } from 'vitest'
import { buildSchema } from 'type-graphql'
import { createRequire } from 'node:module'
import { AuthResolver } from '../../src/resolvers/auth.resolver'
import { CategoryResolver } from '../../src/resolvers/category.resolver'
import { TransactionResolver } from '../../src/resolvers/transaction.resolver'
import { resetDb } from '../helpers/db'
import { signJwt } from '../../src/utils/jwt'
import { prismaClient } from '../../prisma/prisma'

describe('Category and Transaction flows', () => {
  const require = createRequire(import.meta.url)
  const typeGraphqlRequire = createRequire(require.resolve('type-graphql'))
  const { graphql } = typeGraphqlRequire('graphql') as typeof import('graphql')

  beforeEach(async () => {
    await resetDb()
  })

  it('creates and lists categories and transactions for a user', async () => {
    const schema = await buildSchema({
      resolvers: [AuthResolver, CategoryResolver, TransactionResolver],
      validate: false,
    })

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
          password: 'secret',
        },
      },
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
      context: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    expect(registerResult.errors).toBeUndefined()
    const userId = registerResult.data?.register?.user?.id as string
    const token = signJwt({ id: userId, email: 'flow2@financy.local' }, '15m')
    const authContext = { userId, token, req: {} as never, res: {} as never }

    const createCategoryResult = await graphql({
      schema,
      source: `
        mutation CreateCategory($data: CreateCategoryInput!) {
          createCategory(data: $data) { id name }
        }
      `,
      variableValues: { data: { name: 'Food' } },
      contextValue: authContext,
      context: authContext,
    })

    const categoryId = createCategoryResult.data?.createCategory?.id as string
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
      context: authContext,
    })

    expect(createTransactionResult.errors).toBeUndefined()

    const listCategoriesResult = await graphql({
      schema,
      source: `query { listCategories { id name } }`,
      contextValue: authContext,
      context: authContext,
    })

    expect(listCategoriesResult.data?.listCategories).toHaveLength(1)

    const listTransactionsResult = await graphql({
      schema,
      source: `query { listTransactions { id amount type } }`,
      contextValue: authContext,
      context: authContext,
    })

    expect(listTransactionsResult.data?.listTransactions).toHaveLength(1)
  })

  it('updates and deletes via GraphQL with auth', async () => {
    const schema = await buildSchema({
      resolvers: [AuthResolver, CategoryResolver, TransactionResolver],
      validate: false,
    })

    const user = await prismaClient.user.create({
      data: {
        name: 'Updater',
        email: 'update@financy.local',
        password: 'secret',
      },
    })

    const userId = user.id
    const token = signJwt({ id: userId, email: user.email }, '15m')
    const authContext = { userId, token, req: {} as never, res: {} as never }

    const createCategoryResult = await graphql({
      schema,
      source: `
        mutation CreateCategory($data: CreateCategoryInput!) {
          createCategory(data: $data) { id name }
        }
      `,
      variableValues: { data: { name: 'Fuel' } },
      contextValue: authContext,
      context: authContext,
    })

    if (createCategoryResult.errors) {
      throw new Error(createCategoryResult.errors[0]?.message)
    }
    const categoryId = createCategoryResult.data?.createCategory?.id as string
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
      context: authContext,
    })

    expect(updateCategoryResult.errors).toBeUndefined()
    expect(updateCategoryResult.data?.updateCategory?.name).toBe('Fuel Updated')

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
      context: authContext,
    })

    const transactionId = createTransactionResult.data?.createTransaction?.id as string

    const updateTransactionResult = await graphql({
      schema,
      source: `
        mutation UpdateTransaction($id: String!, $data: UpdateTransactionInput!) {
          updateTransaction(id: $id, data: $data) { id amount }
        }
      `,
      variableValues: { id: transactionId, data: { amount: 60 } },
      contextValue: authContext,
      context: authContext,
    })

    expect(updateTransactionResult.data?.updateTransaction?.amount).toBe(60)

    const deleteTransactionResult = await graphql({
      schema,
      source: `
        mutation DeleteTransaction($id: String!) {
          deleteTransaction(id: $id)
        }
      `,
      variableValues: { id: transactionId },
      contextValue: authContext,
      context: authContext,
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
      context: authContext,
    })

    expect(deleteCategoryResult.data?.deleteCategory).toBe(true)
  })

  it('rejects unauthenticated access', async () => {
    const schema = await buildSchema({
      resolvers: [AuthResolver, CategoryResolver, TransactionResolver],
      validate: false,
    })

    const listCategoriesResult = await graphql({
      schema,
      source: `query { listCategories { id name } }`,
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
      context: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    expect(listCategoriesResult.errors?.[0]?.message).toBe('User not authenticated')
  })

  it('rejects unauthenticated mutation access', async () => {
    const schema = await buildSchema({
      resolvers: [AuthResolver, CategoryResolver, TransactionResolver],
      validate: false,
    })

    const createCategoryResult = await graphql({
      schema,
      source: `
        mutation CreateCategory($data: CreateCategoryInput!) {
          createCategory(data: $data) { id }
        }
      `,
      variableValues: { data: { name: 'Blocked' } },
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
      context: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    expect(createCategoryResult.errors?.[0]?.message).toBe('User not authenticated')
  })
})
