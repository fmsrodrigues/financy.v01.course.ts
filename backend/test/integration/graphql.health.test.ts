import { describe, expect, it } from 'vitest'
import { buildSchema } from 'type-graphql'
import { AuthResolver } from '../../src/resolvers/auth.resolver'
import { CategoryResolver } from '../../src/resolvers/category.resolver'
import { TransactionResolver } from '../../src/resolvers/transaction.resolver'

describe('GraphQL schema', () => {
  it('builds schema with resolvers', async () => {
    const schema = await buildSchema({
      resolvers: [AuthResolver, CategoryResolver, TransactionResolver],
      validate: false,
    })

    expect(schema).toBeDefined()
  })
})
