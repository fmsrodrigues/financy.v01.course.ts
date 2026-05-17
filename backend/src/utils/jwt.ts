import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';

export type JwtPayload = {
  id: string
  email: string
}

export type RefreshJwtPayload = JwtPayload & {
  tokenId: string
}

export const signJwt = (payload: JwtPayload, expiresIn?: string) => {
  const secret: Secret = process.env.JWT_SECRET as unknown as Secret
  const options: SignOptions = {}
  if (expiresIn) {
    options.expiresIn = expiresIn as unknown as NonNullable<SignOptions['expiresIn']>
  }
  return jwt.sign(payload, secret, options)
}

export const signRefreshJwt = (payload: RefreshJwtPayload, expiresIn?: string) => {
  const secret: Secret = process.env.JWT_REFRESH_SECRET as unknown as Secret
  const options: SignOptions = {}
  if (expiresIn) {
    options.expiresIn = expiresIn as unknown as NonNullable<SignOptions['expiresIn']>
  }
  return jwt.sign(payload, secret, options)
}

export const verifyJwt = (token: string) => {
  const secret: Secret = process.env.JWT_SECRET as unknown as Secret
  return jwt.verify(token, secret) as JwtPayload
}

export const verifyRefreshJwt = (token: string) => {
  const secret: Secret = process.env.JWT_REFRESH_SECRET as unknown as Secret
  return jwt.verify(token, secret) as RefreshJwtPayload
}
