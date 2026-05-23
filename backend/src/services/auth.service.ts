import { prismaClient } from '../prisma/prisma'
import { LoginInput, RefreshTokenInput, RegisterInput } from '../dtos/input/auth.input'
import { comparePassword, hashPassword } from '../utils/hash'
import { signJwt, signRefreshJwt, verifyRefreshJwt } from '../utils/jwt'
import crypto from 'node:crypto'
import { AuthOutput } from '../dtos/output/auth.output'
import { AuthError, ConflictError, ValidationError } from '../utils/errors'

const ACCESS_TOKEN_EXPIRES = '15m'
const REFRESH_TOKEN_EXPIRES = '7d'

export class AuthService {
  async register(data: RegisterInput): Promise<AuthOutput> {
    const existingUser = await prismaClient.user.findUnique({
      where: { email: data.email },
    })
    if (existingUser) throw new ConflictError('Email already registered')

    // This is now also covered by declarative validation, but keeping it as a safeguard
    if (data.password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters long')
    }

    const password = await hashPassword(data.password)

    const user = await prismaClient.user.create({
      data: {
        name: data.name,
        email: data.email,
        password,
      },
    })

    return this.generateTokens(user.id, user.email)
  }

  async login(data: LoginInput): Promise<AuthOutput> {
    const user = await prismaClient.user.findUnique({
      where: { email: data.email },
    })
    if (!user) throw new AuthError('Invalid credentials')

    const isValid = await comparePassword(data.password, user.password)
    if (!isValid) throw new AuthError('Invalid credentials')

    return this.generateTokens(user.id, user.email)
  }

  async refresh(data: RefreshTokenInput): Promise<AuthOutput> {
    try {
      const payload = verifyRefreshJwt(data.refreshToken)
      console.log('[auth] refresh payload verified', { payload })

      const stored = await prismaClient.refreshToken.findUnique({
        where: { token: data.refreshToken },
        include: { user: true },
      })

      if (!stored) {
        console.error('[auth] refresh failed: token not found in db')
        throw new AuthError('Invalid refresh token')
      }

      if (stored.revokedAt) {
        console.error('[auth] refresh failed: token already revoked', { revokedAt: stored.revokedAt })
        throw new AuthError('Invalid refresh token')
      }

      if (stored.expiresAt < new Date()) {
        console.error('[auth] refresh failed: token expired', { expiresAt: stored.expiresAt })
        throw new AuthError('Refresh token expired')
      }

      if (stored.id !== payload.tokenId) {
        console.error('[auth] refresh failed: token id mismatch', { storedId: stored.id, payloadId: payload.tokenId })
        throw new AuthError('Invalid refresh token')
      }

      await prismaClient.refreshToken.update({
        where: { token: data.refreshToken },
        data: { revokedAt: new Date() },
      })

      console.log('[auth] refresh success: generating new tokens for', payload.email)
      return this.generateTokens(payload.id, payload.email)
    } catch (error) {
      if (error instanceof AuthError) throw error
      console.error('[auth] refresh method error', error)
      throw new AuthError('Invalid refresh token')
    }
  }

  async logout(data: RefreshTokenInput): Promise<boolean> {
    const stored = await prismaClient.refreshToken.findUnique({
      where: { token: data.refreshToken },
    })
    if (!stored) return true

    await prismaClient.refreshToken.update({
      where: { token: data.refreshToken },
      data: { revokedAt: new Date() },
    })

    return true
  }

  private async generateTokens(userId: string, email: string): Promise<AuthOutput> {
    const token = signJwt({ id: userId, email }, ACCESS_TOKEN_EXPIRES)

    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + 7)

    const refreshId = crypto.randomUUID()
    const refreshToken = signRefreshJwt(
      { id: userId, email, tokenId: refreshId },
      REFRESH_TOKEN_EXPIRES
    )

    const stored = await prismaClient.refreshToken.create({
      data: {
        id: refreshId,
        token: refreshToken,
        userId,
        expiresAt,
      },
      include: { user: true },
    })

    return {
      token,
      refreshToken,
      user: stored.user,
    }
  }
}
