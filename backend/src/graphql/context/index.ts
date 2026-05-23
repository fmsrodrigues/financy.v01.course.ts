import { type ExpressContextFunctionArgument } from '@as-integrations/express5'
import { type JwtPayload, verifyJwt } from '../../utils/jwt'

export type GraphqlContext = {
  userId: string | undefined
  token: string | undefined
  authError?: string
  req: ExpressContextFunctionArgument['req']
  res: ExpressContextFunctionArgument['res']
}

export const buildContext = async ({
  req,
  res,
}: ExpressContextFunctionArgument): Promise<GraphqlContext> => {
  const authHeader = req.headers.authorization
  let userId: string | undefined
  let token: string | undefined
  let authError: string | undefined

  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring('Bearer '.length)
    try {
      const payload = verifyJwt(token) as JwtPayload
      userId = payload.id
    } catch (error: any) {
      if (error.name === 'TokenExpiredError') {
        authError = 'TOKEN_EXPIRED'
      } else {
        console.error('[auth] invalid token', error)
      }
    }
  } else if (authHeader) {
    console.warn('[auth] unsupported authorization header')
  }

  return { userId, token, authError, req, res }
}
