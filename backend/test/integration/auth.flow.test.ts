import { describe, expect, it, beforeEach } from 'vitest'
import { buildSchema } from 'type-graphql'
import { createRequire } from 'node:module'
import { AuthResolver } from '../../src/resolvers/auth.resolver'
import { CategoryResolver } from '../../src/resolvers/category.resolver'
import { resetDb } from '../helpers/db'

describe('Auth flow', () => {
  const require = createRequire(import.meta.url)
  const typeGraphqlRequire = createRequire(require.resolve('type-graphql'))
  const { graphql } = typeGraphqlRequire('graphql') as typeof import('graphql')
  beforeEach(async () => {
    await resetDb()
  })

  it('registers, logs in, refreshes, and logs out', async () => {
    const schema = await buildSchema({
      resolvers: [AuthResolver, CategoryResolver],
      validate: false,
    })

    const registerResult = await graphql({
      schema,
      source: `
        mutation Register($data: RegisterInput!) {
          register(data: $data) {
            token
            refreshToken
            user { id email name }
          }
        }
      `,
      variableValues: {
        data: {
          name: 'Test User',
          email: 'flow@financy.local',
          password: 'secret123456',
        },
      },
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    expect(registerResult.errors).toBeUndefined()
    const registerPayload = registerResult.data?.register as any
    expect(registerPayload.token).toBeDefined()
    expect(registerPayload.refreshToken).toBeDefined()

    const loginResult = await graphql({
      schema,
      source: `
        mutation Login($data: LoginInput!) {
          login(data: $data) {
            token
            refreshToken
          }
        }
      `,
      variableValues: {
        data: {
          email: 'flow@financy.local',
          password: 'secret123456',
        },
      },
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    expect(loginResult.errors).toBeUndefined()
    const loginPayload = loginResult.data?.login as any
    expect(loginPayload.token).toBeDefined()
    expect(loginPayload.refreshToken).toBeDefined()

    const refreshResult = await graphql({
      schema,
      source: `
        mutation Refresh($data: RefreshTokenInput!) {
          refreshToken(data: $data) {
            token
            refreshToken
          }
        }
      `,
      variableValues: {
        data: {
          refreshToken: loginPayload.refreshToken,
        },
      },
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    expect(refreshResult.errors).toBeUndefined()
    const refreshPayload = refreshResult.data?.refreshToken as any
    expect(refreshPayload.refreshToken).toBeDefined()
    expect(refreshPayload.refreshToken).not.toEqual(loginPayload.refreshToken)

    const logoutResult = await graphql({
      schema,
      source: `
        mutation Logout($data: RefreshTokenInput!) {
          logout(data: $data)
        }
      `,
      variableValues: {
        data: {
          refreshToken: refreshPayload.refreshToken,
        },
      },
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    expect(logoutResult.errors).toBeUndefined()
    expect(logoutResult.data?.logout).toBe(true)
  })

  it('rejects refresh token reuse after rotation', async () => {
    const schema = await buildSchema({
      resolvers: [AuthResolver, CategoryResolver],
      validate: false,
    })

    const registerResult = await graphql({
      schema,
      source: `
        mutation Register($data: RegisterInput!) {
          register(data: $data) { refreshToken }
        }
      `,
      variableValues: {
        data: {
          name: 'Reuse User',
          email: 'reuse@financy.local',
          password: 'secret123456',
        },
      },
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    const firstRefresh = (registerResult.data?.register as any)?.refreshToken as string

    const refreshResult = await graphql({
      schema,
      source: `
        mutation Refresh($data: RefreshTokenInput!) {
          refreshToken(data: $data) { refreshToken }
        }
      `,
      variableValues: {
        data: { refreshToken: firstRefresh },
      },
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    const rotatedRefresh = (refreshResult.data?.refreshToken as any)?.refreshToken as string
    expect(rotatedRefresh).toBeDefined()
    expect(rotatedRefresh).not.toEqual(firstRefresh)

    const reuseResult = await graphql({
      schema,
      source: `
        mutation Refresh($data: RefreshTokenInput!) {
          refreshToken(data: $data) { refreshToken }
        }
      `,
      variableValues: {
        data: { refreshToken: firstRefresh },
      },
      contextValue: { userId: undefined, token: undefined, req: undefined, res: undefined },
    })

    expect(reuseResult.errors?.[0]?.message).toBe('Invalid refresh token')
  })
})
