import { type MiddlewareFn } from 'type-graphql'
import { type GraphqlContext } from '../graphql/context'
import { AuthError } from '../utils/errors'

export const IsAuth: MiddlewareFn<GraphqlContext> = async (
  { context },
  next
) => {
  if (!context || !context.userId) {
    if (context?.authError === 'TOKEN_EXPIRED') {
      throw new AuthError('TOKEN_EXPIRED')
    }
    throw new AuthError('User not authenticated')
  }
  return next()
}
