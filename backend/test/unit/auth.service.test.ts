import { describe, expect, it, beforeAll, afterAll } from 'vitest'
import { AuthService } from '../../src/services/auth.service'
import { prismaClient } from '../../src/prisma/prisma'
import { hashPassword } from '../../src/utils/hash'
import { signRefreshJwt } from '../../src/utils/jwt'
import crypto from 'node:crypto'

describe('AuthService', () => {
  beforeAll(() => {
    process.env.JWT_SECRET = 'test-secret'
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret'
  })

  afterAll(async () => {
    await prismaClient.refreshToken.deleteMany({})
    await prismaClient.user.deleteMany({})
  })

  it('refresh rotates tokens and revokes old', async () => {
    const password = await hashPassword('test123')
    const user = await prismaClient.user.create({
      data: {
        name: 'Test',
        email: `test-${Date.now()}@financy.local`,
        password,
      },
    })

    const refreshId = crypto.randomUUID()
    const refreshToken = signRefreshJwt(
      { id: user.id, email: user.email, tokenId: refreshId },
      '7d'
    )
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)

    await prismaClient.refreshToken.create({
      data: {
        id: refreshId,
        token: refreshToken,
        userId: user.id,
        expiresAt,
      },
    })

    const service = new AuthService()
    const result = await service.refresh({ refreshToken })

    expect(result.token).toBeDefined()
    expect(result.refreshToken).toBeDefined()
    expect(result.refreshToken).not.toEqual(refreshToken)

    const storedOld = await prismaClient.refreshToken.findUnique({
      where: { token: refreshToken },
    })
    expect(storedOld?.revokedAt).toBeTruthy()
  })
})
