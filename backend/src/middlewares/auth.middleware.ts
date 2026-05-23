import { type MiddlewareFn } from 'type-graphql'
import { type GraphqlContext } from '../graphql/context'

export const IsAuth: MiddlewareFn<GraphqlContext> = async (
  { context },
  next
) => {
  if (!context || !context.userId) {
    if (context?.authError === 'TOKEN_EXPIRED') {
      throw new Error('TOKEN_EXPIRED')
    }
    throw new Error('User not authenticated')
  }
  return next()
}
