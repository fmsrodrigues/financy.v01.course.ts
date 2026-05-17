import { type MiddlewareFn } from 'type-graphql'
import { type GraphqlContext } from '../graphql/context'

export const IsAuth: MiddlewareFn<GraphqlContext> = async (
  { context },
  next
) => {
  if (!context.userId) throw new Error('User not authenticated')
  return next()
}
